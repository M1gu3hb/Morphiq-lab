Unicode true
Target amd64-unicode
Name "Morfi"
OutFile "dist/Morfi-Setup.exe"
RequestExecutionLevel user
InstallDir "$LOCALAPPDATA\Programs\Morfi"
SetCompressor /SOLID lzma
SetCompressorDictSize 64
Icon "dist/morfi.ico"
UninstallIcon "dist/morfi.ico"
VIProductVersion "1.0.0.0"
VIAddVersionKey "ProductName" "Morfi"
VIAddVersionKey "CompanyName" "Morphiq Lab"
VIAddVersionKey "FileDescription" "Instalador de Morfi"
VIAddVersionKey "FileVersion" "1.0.0"
VIAddVersionKey "LegalCopyright" "Miguel Huerta Bautista"
!include "MUI2.nsh"
!define MUI_ICON "dist/morfi.ico"
!define MUI_UNICON "dist/morfi.ico"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"
!define KEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\Morfi"
AutoCloseWindow true
Section
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  File "dist/Morfi.exe"
  File "${RUNTIME}/*.pak"
  File "${RUNTIME}/*.dat"
  File "${RUNTIME}/*.bin"
  File "${RUNTIME}/LICENSE*"
  File "${RUNTIME}/*.json"
  File /x dxcompiler.dll "${RUNTIME}/*.dll"
  SetOutPath "$INSTDIR\locales"
  File "${RUNTIME}/locales/en-US.pak"
  File "${RUNTIME}/locales/es.pak"
  File "${RUNTIME}/locales/es-419.pak"
  SetOutPath "$INSTDIR\resources"
  File "dist/app.asar"
  SetOutPath "$INSTDIR"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortCut "$SMPROGRAMS\Morfi.lnk" "$INSTDIR\Morfi.exe"
  WriteRegStr HKCU "${KEY}" "DisplayName" "Morfi"
  WriteRegStr HKCU "${KEY}" "Publisher" "Morphiq Lab"
  WriteRegStr HKCU "${KEY}" "DisplayVersion" "1.0.0"
  WriteRegStr HKCU "${KEY}" "DisplayIcon" "$INSTDIR\Morfi.exe"
  WriteRegStr HKCU "${KEY}" "UninstallString" '$\"$INSTDIR\Desinstalar.exe$\"'
  WriteRegDWORD HKCU "${KEY}" "NoModify" 1
  WriteRegDWORD HKCU "${KEY}" "NoRepair" 1
  IfSilent +2
    Exec '"$INSTDIR\Morfi.exe"'
SectionEnd
Section "Uninstall"
  SetShellVarContext current
  ClearErrors
  Delete "$INSTDIR\Morfi.exe"
  IfErrors 0 +3
    MessageBox MB_OK "Cierra Morfi desde la bandeja del sistema y vuelve a intentarlo." /SD IDOK
    Abort
  Delete "$SMPROGRAMS\Morfi.lnk"
  DeleteRegKey HKCU "${KEY}"
  Delete "$INSTDIR\resources\app.asar"
  Delete "$INSTDIR\locales\en-US.pak"
  Delete "$INSTDIR\locales\es.pak"
  Delete "$INSTDIR\locales\es-419.pak"
  RMDir "$INSTDIR\resources"
  RMDir "$INSTDIR\locales"
  Delete "$INSTDIR\LICENSE"
  Delete "$INSTDIR\LICENSES.chromium.html"
  Delete "$INSTDIR\icudtl.dat"
  Delete "$INSTDIR\chrome_100_percent.pak"
  Delete "$INSTDIR\chrome_200_percent.pak"
  Delete "$INSTDIR\resources.pak"
  Delete "$INSTDIR\snapshot_blob.bin"
  Delete "$INSTDIR\v8_context_snapshot.bin"
  Delete "$INSTDIR\d3dcompiler_47.dll"
  Delete "$INSTDIR\electron_wer.dll"
  Delete "$INSTDIR\ffmpeg.dll"
  Delete "$INSTDIR\vk_swiftshader.dll"
  Delete "$INSTDIR\vk_swiftshader_icd.json"
  Delete "$INSTDIR\vulkan-1.dll"
  Delete "$INSTDIR\Desinstalar.exe"
  RMDir "$INSTDIR"
SectionEnd
