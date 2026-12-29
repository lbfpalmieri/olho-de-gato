# Olho de gato: lê o texto do painel de missões que o jogo mostra na tela (OCR do próprio Windows).
# Só olha os pixels da tela, como um print. Não lê a memória do jogo, não aperta tecla e não clica.
# Protocolo: uma linha por pedido no stdin, uma linha JSON por resposta no stdout.
#   captura X Y L A [mx my ml ma] -> a ÚNICA foto da tela: guarda a imagem na memória (pinta de preto a região m*, a do
#                                   próprio overlay). O main.js só pede uma captura por tecla apertada (regra da GGG).
#   tela X Y L A                 -> lê o texto da região, DA FOTO guardada (não olha a tela de novo)
#   zoom X Y L A                 -> região pequena da foto, lida com 4x de aumento (ex.: a quantidade "3x" de uma linha)
#   foto X Y L A CAMINHO         -> só grava os pixels da região da foto (BGRA cru) no CAMINHO, sem ler texto
#   soltar                       -> joga a foto fora
#   arq CAMINHO X Y L A [esc]    -> lê a região de um PNG (pra teste); esc = aumento (2 ou 4)
#   cru CAMINHO L A ESC          -> lê o texto de uma imagem BGRA crua de L x A (montada pelo Node)
# CAMINHO vai em base64 (UTF-8): a pasta do usuário pode ter espaço ou acento.
# X Y L A são pixels de verdade da tela, mesmo com o Windows em 125% ou 150%.
# As caixas das linhas e palavras voltam sempre em pixels da tela (ou da imagem inteira).
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
[Console]::InputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Drawing
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType = WindowsRuntime]
$null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]
$null = [Windows.Globalization.Language, Windows.Foundation, ContentType = WindowsRuntime]
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.Text;
public static class OlhoJanela {
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern IntPtr SetThreadDpiAwarenessContext(IntPtr c);
  // pixels de verdade, mesmo com a tela do Windows em 125% ou 150%
  public static bool Pixels() { try { return SetThreadDpiAwarenessContext(new IntPtr(-4)) != IntPtr.Zero; } catch { return false; } }
  // o PoE2 está na frente? (a janela "Path of Exile 2"; site ou vídeo com esse nome no título não conta)
  public static bool Jogo() {
    IntPtr h = GetForegroundWindow();
    var sb = new StringBuilder(256); GetWindowText(h, sb, 256);
    string t = sb.ToString().Trim();
    if (t == "Path of Exile 2") return true;
    if (!t.StartsWith("Path of Exile 2")) return false;
    var c = new StringBuilder(64); GetClassName(h, c, 64); // sem abrir o processo do jogo
    return c.ToString() == "POEWindowClass";
  }
}
'@
$pixels = [OlhoJanela]::Pixels()
function Caminho([string]$b) { [System.Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($b)) }

$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Esperar($op, [Type]$tipo) {
  $t = $asTask.MakeGenericMethod($tipo).Invoke($null, @($op))
  $null = $t.Wait(-1)
  $t.Result
}

# o leitor em inglês, se o Windows tiver; senão o do idioma do Windows (o português lê as mesmas letras)
$motor = $null
try { $motor = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage([Windows.Globalization.Language]::new('en-US')) } catch {}
if ($null -eq $motor) { try { $motor = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages() } catch {} }
if ($null -eq $motor) { foreach ($l in [Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages) { if ($null -eq $motor) { $motor = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($l) } } }
$idioma = ''; if ($null -ne $motor) { $idioma = $motor.RecognizerLanguage.LanguageTag }

function Ler([System.Drawing.Bitmap]$bmp, [int]$esc = 2, [int]$ox = 0, [int]$oy = 0) {
  # texto do jogo é claro em fundo escuro e pequeno: aumenta 2x (ou mais, no zoom) pro OCR acertar mais.
  # As caixas voltam em pixels da tela (divide pela escala e soma o canto da região).
  if ($null -eq $motor) { throw 'sem leitor de texto no Windows' }
  # o leitor do Windows tem um tamanho máximo de imagem (tela 4K aumentada 2x passa dele)
  $max = [Windows.Media.Ocr.OcrEngine]::MaxImageDimension
  while ($esc -gt 1 -and ([Math]::Max($bmp.Width, $bmp.Height) * $esc) -gt $max) { $esc-- }
  $big = New-Object System.Drawing.Bitmap ($bmp.Width * $esc), ($bmp.Height * $esc)
  $g = [System.Drawing.Graphics]::FromImage($big)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.DrawImage($bmp, 0, 0, $big.Width, $big.Height)
  $g.Dispose()
  $ms = New-Object System.IO.MemoryStream
  $big.Save($ms, [System.Drawing.Imaging.ImageFormat]::Bmp)
  $big.Dispose()
  $ms.Position = 0
  $ras = [System.IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($ms)
  $dec = Esperar ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($ras)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $sb = Esperar ($dec.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
  $res = Esperar ($motor.RecognizeAsync($sb)) ([Windows.Media.Ocr.OcrResult])
  $sb.Dispose(); $ms.Dispose()
  $linhas = @()
  foreach ($l in $res.Lines) {
    $x0 = 99999; $y0 = 99999; $x1 = 0; $y1 = 0
    # cada palavra com a caixa dela (pra pôr o preço do lado da linha, na tela)
    $ws = @()
    foreach ($w in $l.Words) {
      $r = $w.BoundingRect
      if ($r.X -lt $x0) { $x0 = $r.X }; if ($r.Y -lt $y0) { $y0 = $r.Y }
      if ($r.X + $r.Width -gt $x1) { $x1 = $r.X + $r.Width }; if ($r.Y + $r.Height -gt $y1) { $y1 = $r.Y + $r.Height }
      $ws += [pscustomobject]@{ t = $w.Text; x = [int]($r.X / $esc) + $ox; y = [int]($r.Y / $esc) + $oy; r = [int](($r.X + $r.Width) / $esc) + $ox; b = [int](($r.Y + $r.Height) / $esc) + $oy }
    }
    $linhas += [pscustomobject]@{ t = $l.Text; x = [int]($x0 / $esc) + $ox; y = [int]($y0 / $esc) + $oy; r = [int]($x1 / $esc) + $ox; b = [int]($y1 / $esc) + $oy; ws = $ws }
  }
  return ,$linhas
}

# pixels crus (BGRA, 4 bytes por pixel, linha após linha) <-> Bitmap: o Node lê e escreve esse formato sem biblioteca
function GravarCru([System.Drawing.Bitmap]$bmp, [string]$arq) {
  $r = New-Object System.Drawing.Rectangle 0, 0, $bmp.Width, $bmp.Height
  $d = $bmp.LockBits($r, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $n = $d.Stride * $bmp.Height
  $b = New-Object byte[] $n
  [System.Runtime.InteropServices.Marshal]::Copy($d.Scan0, $b, 0, $n)
  $bmp.UnlockBits($d)
  [System.IO.File]::WriteAllBytes($arq, $b)
}
function LerCru([string]$arq, [int]$w, [int]$h) {
  $b = [System.IO.File]::ReadAllBytes($arq)
  $bmp = New-Object System.Drawing.Bitmap $w, $h, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $r = New-Object System.Drawing.Rectangle 0, 0, $w, $h
  $d = $bmp.LockBits($r, [System.Drawing.Imaging.ImageLockMode]::WriteOnly, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  [System.Runtime.InteropServices.Marshal]::Copy($b, 0, $d.Scan0, [Math]::Min($b.Length, $d.Stride * $h))
  $bmp.UnlockBits($d)
  return $bmp
}

function Responder($obj) { [Console]::Out.WriteLine(($obj | ConvertTo-Json -Compress -Depth 6)); [Console]::Out.Flush() }

Responder @{ pronto = $true; idioma = $idioma; pixels = $pixels }
$quadro = $null; $qx = 0; $qy = 0 # a foto da tela e o canto dela
while ($true) {
  $linha = [Console]::In.ReadLine()
  if ($null -eq $linha -or $linha -eq 'sair') { break }
  try {
    $p = $linha.Trim() -split '\s+'
    if ($p[0] -eq 'arq') {
      $img = [System.Drawing.Bitmap]::FromFile((Caminho $p[1]))
      $x = [int]$p[2]; $y = [int]$p[3]; $w = [int]$p[4]; $h = [int]$p[5]
      $esc = 2; if ($p.Count -ge 7) { $esc = [int]$p[6] }
      $bmp = $img.Clone((New-Object System.Drawing.Rectangle $x, $y, $w, $h), $img.PixelFormat)
      $img.Dispose()
      $lin = Ler $bmp $esc $x $y; $bmp.Dispose()
      Responder @{ ok = $true; fg = $true; linhas = $lin }
      continue
    }
    if ($p[0] -eq 'cru') {
      # cru CAMINHO L A ESC: lê o texto de uma imagem montada pelo Node (ex.: os números das pilhas do inventário)
      $bmp = LerCru (Caminho $p[1]) ([int]$p[2]) ([int]$p[3])
      $lin = Ler $bmp ([int]$p[4]) 0 0; $bmp.Dispose()
      Responder @{ ok = $true; fg = $true; linhas = $lin }
      continue
    }
    if ($p[0] -eq 'soltar') {
      if ($quadro) { $quadro.Dispose(); $quadro = $null }
      Responder @{ ok = $true; fg = $true }
      continue
    }
    $x = [int]$p[1]; $y = [int]$p[2]; $w = [int]$p[3]; $h = [int]$p[4]
    if ($p[0] -eq 'captura') {
      if ($quadro) { $quadro.Dispose(); $quadro = $null }
      if (-not [OlhoJanela]::Jogo()) { Responder @{ ok = $true; fg = $false }; continue }
      $bmp = New-Object System.Drawing.Bitmap $w, $h
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      $g.CopyFromScreen($x, $y, 0, 0, $bmp.Size)
      if ($p.Count -ge 9) {
        # o próprio overlay pode estar em cima da região: pinta de preto pra não ler o texto dele
        $g.FillRectangle([System.Drawing.Brushes]::Black, ([int]$p[5] - $x), ([int]$p[6] - $y), [int]$p[7], [int]$p[8])
      }
      $g.Dispose()
      $quadro = $bmp; $qx = $x; $qy = $y
      Responder @{ ok = $true; fg = $true; w = $w; h = $h }
      continue
    }
    if (-not $quadro) { Responder @{ ok = $false; erro = 'sem captura' }; continue }
    # daqui pra baixo só recorta a foto guardada
    $bmp = New-Object System.Drawing.Bitmap $w, $h
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = 'NearestNeighbor'; $g.PixelOffsetMode = 'Half'
    $g.DrawImage($quadro, (New-Object System.Drawing.Rectangle ($qx - $x), ($qy - $y), $quadro.Width, $quadro.Height))
    $g.Dispose()
    if ($p[0] -eq 'foto') {
      # foto X Y L A CAMINHO: só guarda os pixels (o Node reconhece os ícones do inventário), sem ler texto
      GravarCru $bmp (Caminho $p[5]); $bmp.Dispose()
      Responder @{ ok = $true; fg = $true; w = $w; h = $h }
      continue
    }
    # zoom: pedaço pequeno (ex.: o "3x" colado no ícone da Expedição) lido com 4x de aumento
    $esc = 2; if ($p[0] -eq 'zoom') { $esc = 4 }
    $lin = Ler $bmp $esc $x $y; $bmp.Dispose()
    Responder @{ ok = $true; fg = $true; linhas = $lin }
  } catch {
    Responder @{ ok = $false; erro = $_.Exception.Message }
  }
}
