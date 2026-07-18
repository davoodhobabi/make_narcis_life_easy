!macro trySilentUninstallByGuid _GUID
  StrCmp "${APP_GUID}" "${_GUID}" +4
  ReadRegStr $R0 SHCTX "Software\Microsoft\Windows\CurrentVersion\Uninstall\${_GUID}" "UninstallString"
  StrCmp $R0 "" +3
  ExecWait '$R0 /S' $R1
!macroend

!macro preInit
  !insertmacro trySilentUninstallByGuid "0eff4bed-a85b-5d34-a3b7-806a6db37552"
  !insertmacro trySilentUninstallByGuid "50f9ef79-f58a-5410-8f45-018b83422d5d"
!macroend
