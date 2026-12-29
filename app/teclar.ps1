# Olho de gato: põe a busca salva na caixa de procurar do jogo (baú ou loja), quando VOCÊ clica nela no olho.
# É a única parte do programa que aperta tecla. Um clique seu = um pedido "buscar" = uma vez só: Ctrl+F (a caixa de
# procurar do jogo), Ctrl+V (o texto que o programa acabou de copiar) e Enter. Não clica, não mexe o mouse, não repete e
# não faz nada por tempo. Sem o PoE2 na frente, não aperta nada.
# Protocolo: uma linha por pedido no stdin, uma linha por resposta no stdout.
#   buscar  -> ok | fora (o jogo não está na frente) | presa (Ctrl, Alt ou Shift segurado) | bloqueado (o Windows recusou)
#   sair
# Sai sozinho quando o programa que abriu este fecha (o stdin acaba).
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -TypeDefinition @'
using System;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
public static class OlhoTecla {
  [StructLayout(LayoutKind.Sequential)] struct MOUSE { public int X, Y; public uint Dado, Flags, Hora; public IntPtr Extra; }
  [StructLayout(LayoutKind.Sequential)] struct TECLA { public ushort Vk, Scan; public uint Flags, Hora; public IntPtr Extra; }
  [StructLayout(LayoutKind.Explicit)] struct UNIAO { [FieldOffset(0)] public MOUSE M; [FieldOffset(0)] public TECLA K; }
  [StructLayout(LayoutKind.Sequential)] struct ENTRADA { public uint Tipo; public UNIAO U; }
  [DllImport("user32.dll", SetLastError = true)] static extern uint SendInput(uint n, ENTRADA[] e, int tam);
  [DllImport("user32.dll")] static extern uint MapVirtualKey(uint vk, uint tipo);
  [DllImport("user32.dll")] static extern short GetAsyncKeyState(int vk);
  [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  const ushort CTRL = 0x11, F = 0x46, V = 0x56, ENTER = 0x0D;

  // o PoE2 é a janela "Path of Exile 2"; site ou vídeo com esse nome no título não conta (a classe é a da janela do jogo, igual ao clip.ps1)
  static bool EhJogo(IntPtr h) {
    var t = new StringBuilder(256); GetWindowText(h, t, 256);
    string s = t.ToString().Trim();
    if (!s.StartsWith("Path of Exile 2")) return false;
    var c = new StringBuilder(64); GetClassName(h, c, 64); string k = c.ToString();
    if (k == "CabinetWClass") return false; // a pasta do jogo aberta no Explorador tem o mesmo nome
    return s == "Path of Exile 2" || k == "POEWindowClass";
  }
  static bool Segurada() { foreach (int vk in new[] { 0x10, 0x11, 0x12, 0x5B, 0x5C }) if ((GetAsyncKeyState(vk) & 0x8000) != 0) return true; return false; }
  static bool Uma(ushort vk, bool solta) {
    var e = new ENTRADA[1];
    e[0].Tipo = 1; e[0].U.K.Vk = vk; e[0].U.K.Scan = (ushort)MapVirtualKey(vk, 0); e[0].U.K.Flags = solta ? 2u : 0u;
    return SendInput(1, e, Marshal.SizeOf(typeof(ENTRADA))) == 1;
  }
  static bool Aperta(ushort vk, bool comCtrl) {
    bool ok = true;
    try {
      if (comCtrl) { ok &= Uma(CTRL, false); Thread.Sleep(12); }
      ok &= Uma(vk, false); Thread.Sleep(18); ok &= Uma(vk, true);
    } finally { if (comCtrl) { Thread.Sleep(12); ok &= Uma(CTRL, true); } } // o Ctrl nunca fica preso
    return ok;
  }
  public static int Tamanho() { return Marshal.SizeOf(typeof(ENTRADA)); }
  public static string Buscar() {
    IntPtr h = GetForegroundWindow();
    if (!EhJogo(h)) return "fora";
    for (int i = 0; Segurada(); i++) { if (i >= 30) return "presa"; Thread.Sleep(20); }
    if (!Aperta(F, true)) return "bloqueado";
    Thread.Sleep(70);
    if (GetForegroundWindow() != h) return "fora";
    if (!Aperta(V, true)) return "bloqueado";
    Thread.Sleep(70);
    if (GetForegroundWindow() != h) return "fora";
    return Aperta(ENTER, false) ? "ok" : "bloqueado";
  }
}
'@
function Dizer($t) { [Console]::Out.WriteLine($t); [Console]::Out.Flush() }
Dizer "pronto $([OlhoTecla]::Tamanho())"
while ($true) {
  $l = [Console]::In.ReadLine()
  if ($null -eq $l -or $l.Trim() -eq 'sair') { break }
  if ($l.Trim() -eq 'buscar') { try { Dizer ([OlhoTecla]::Buscar()) } catch { Dizer 'bloqueado' } }
}
