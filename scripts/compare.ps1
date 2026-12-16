# Usage: powershell -File scripts/compare.ps1 <ref.png> <mine.png> <outDir> [sliceHeight]
param([string]$Ref, [string]$Mine, [string]$Out, [int]$H = 1000)
Add-Type -AssemblyName System.Drawing
New-Item -ItemType Directory -Force $Out | Out-Null
$a = [System.Drawing.Bitmap]::FromFile($Ref)
$b = [System.Drawing.Bitmap]::FromFile($Mine)
$max = [Math]::Max($a.Height, $b.Height)
$n = 0
for ($y = 0; $y -lt $max; $y += $H) {
  $bmp = New-Object System.Drawing.Bitmap 3860, $H
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.Clear([System.Drawing.Color]::Magenta)
  foreach ($pair in @(@($a, 0), @($b, 1940))) {
    $img = $pair[0]; $x = $pair[1]
    $hh = [Math]::Min($H, $img.Height - $y)
    if ($hh -gt 0) {
      $src = New-Object System.Drawing.Rectangle 0, $y, $img.Width, $hh
      $dst = New-Object System.Drawing.Rectangle $x, 0, $img.Width, $hh
      $g.DrawImage($img, $dst, $src, [System.Drawing.GraphicsUnit]::Pixel)
    }
  }
  $g.Dispose(); $bmp.Save((Join-Path $Out ("cmp_{0}.png" -f $n))); $bmp.Dispose(); $n++
}
$a.Dispose(); $b.Dispose()
"$n slices"
