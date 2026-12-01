// Presentation assets are hosted alongside this module, not in a character card.
import './regional-bootstrap.js?v=20261118-status-restore-v8.1';
const BUILD='20261118-status-restore-v8.1';
async function resource(name,json=false){
 const url=new URL('./regional/'+name,import.meta.url);url.searchParams.set('v',BUILD);
 const response=await fetch(url.href,{cache:'default'});
 if(!response.ok)throw new Error('双地区图鉴资源未完整部署：'+name+'（HTTP '+response.status+'）');
 return json?response.json():response.text();
}
const [version,exterior,shellCSS,presentationCSS,modalCSS,icons,hoennExterior,hoennCSS,hoennIcon]=await Promise.all([
 resource('version.json',true),resource('shell.html'),resource('shell.css'),
 resource('presentation.css'),resource('modal.css'),resource('icons.json',true),
 // 丰缘图鉴外壳（hoenn-dex-v1）：三个新文件，原有文件不变。
 // 这三个文件万一没传上去，只是丰缘图鉴退回原版外观，不影响关都、城都。
 resource('hoenn-shell.html').catch(()=>''),resource('hoenn-shell.css').catch(()=>''),resource('hoenn-icon.svg').catch(()=>'')
]);
if(version.build!==BUILD)throw new Error('双地区图鉴资源缓存版本不匹配，请完整部署并刷新。');
window.PKMRegionalPresentationAssets=Object.freeze({version:BUILD,hoennDexVersion:'hoenn-dex-v1',exterior,exteriors:Object.freeze({johto:exterior,hoenn:hoennExterior}),css:shellCSS+'\n'+presentationCSS+'\n'+hoennCSS,modalCSS,icons:Object.freeze({...icons,hoenn:hoennIcon.trim()?'data:image/svg+xml,'+encodeURIComponent(hoennIcon.trim()):icons.johto})});
