# Script to render the 3-Minute 1080p Explainer Video for StrataGrid AI using ffmpeg
param(
  [string]$ffmpegPath = "C:\Users\DELL\.gemini\antigravity\scratch\tools\ffmpeg\bin\ffmpeg.exe"
)

if (-not (Test-Path $ffmpegPath)) {
  $found = Get-ChildItem -Path "C:\Users\DELL\.gemini\antigravity\scratch\tools\ffmpeg" -Recurse -Filter "ffmpeg.exe" -ErrorAction SilentlyContinue | Select-Object -First 1 -ExpandProperty FullName
  if ($found) {
    $ffmpegPath = $found
  } else {
    Write-Error "ffmpeg.exe not found."
    exit 1
  }
}

Write-Host "Using FFmpeg at: $ffmpegPath"

$assetsDir = "C:\Users\DELL\.gemini\antigravity\scratch\Strata_Grid-main\public\video_assets"
$outputDir = "C:\Users\DELL\.gemini\antigravity\scratch\Strata_Grid-main\public"
$finalMp4 = "$outputDir\stratagrid_3min_explainer.mp4"

# Generate scene segments
# Scene 1: 35s
# Scene 2: 45s
# Scene 3: 45s
# Scene 4: 35s
# Scene 5: 20s
# Total: 180s (3 minutes)

$concatList = "$outputDir\concat_list.txt"
$concatContent = @"
file '$assetsDir\shot1_infrastructure_crisis.jpg'
duration 35
file '$assetsDir\shot2_h3_digital_twin.jpg'
duration 45
file '$assetsDir\shot3_route_balancing.jpg'
duration 45
file '$assetsDir\shot4_driver_experience.jpg'
duration 35
file '$assetsDir\shot5_operations_center.jpg'
duration 20
file '$assetsDir\shot5_operations_center.jpg'
"@

$concatContent | Set-Content -Path $concatList -Encoding ASCII

Write-Host "Rendering 3-minute 1080p video ($finalMp4)..."

& $ffmpegPath -y -f concat -safe 0 -i $concatList -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,format=yuv420p" -c:v libx264 -preset fast -crf 22 -r 24 -t 180 -pix_fmt yuv420p $finalMp4

if (Test-Path $finalMp4) {
  $file = Get-Item $finalMp4
  Write-Host "SUCCESS: Video generated! Size: $($file.Length) bytes ($([math]::Round($file.Length / 1MB, 2)) MB)"
} else {
  Write-Error "Video rendering failed."
}
