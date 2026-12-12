import { createPackage } from '@electron/asar'
import * as RE from 'resedit'
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'

const runtime = path.resolve(process.env.MORFI_RUNTIME || 'dist/win32')
if (readFileSync(path.join(runtime,'version'),'utf8').trim()!=='45.7.0') throw Error('Se requiere Electron 45.7.0 win32-x64')
await createPackage('dist/app','dist/app.asar')
execFileSync('convert',['../experiments/pet/assets/icon-512.png','-define','icon:auto-resize=256,128,64,48,32,16','dist/morfi.ico'])
const exe = RE.NtExecutable.from(readFileSync(path.join(runtime,'electron.exe')),{ignoreCert:true})
const res = RE.NtExecutableResource.from(exe)
const group = RE.Resource.IconGroupEntry.fromEntries(res.entries)[0]
const icons = RE.Data.IconFile.from(readFileSync('dist/morfi.ico')).icons
RE.Resource.IconGroupEntry.replaceIconsForResource(res.entries,group.id,group.lang,icons.map(i=>i.data))
const vi = RE.Resource.VersionInfo.fromEntries(res.entries)[0]
vi.setFileVersion(1,0,0,0,1033)
vi.setProductVersion(1,0,0,0,1033)
vi.setStringValues({lang:1033,codepage:1200},{
  FileDescription:'Morfi',ProductName:'Morfi',InternalName:'Morfi',
  OriginalFilename:'Morfi.exe',CompanyName:'Morphiq Lab'
})
vi.outputToResourceEntries(res.entries)
res.outputResource(exe)
writeFileSync('dist/Morfi.exe',Buffer.from(exe.generate()))
execFileSync('makensis',['-V3','-DRUNTIME='+runtime,'installer.nsi'],{stdio:'inherit'})
