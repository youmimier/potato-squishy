var _g=Object.defineProperty;var Sg=(Ge,gn,Je)=>gn in Ge?_g(Ge,gn,{enumerable:!0,configurable:!0,writable:!0,value:Je}):Ge[gn]=Je;var C=(Ge,gn,Je)=>Sg(Ge,typeof gn!="symbol"?gn+"":gn,Je);(function(){"use strict";function Ge(){const s=globalThis;return s.tt&&typeof s.tt.createCanvas=="function"?s.tt:null}class gn{constructor(t){C(this,"isDouyin");C(this,"layout");C(this,"recorder",null);C(this,"recordState","idle");C(this,"recordElapsedSec",0);C(this,"recordStartMs",0);C(this,"lastVideoPath","");C(this,"sidebarAvailable",!1);C(this,"launchedFromSidebar",!1);C(this,"toastText","");C(this,"toastExpireAt",0);C(this,"rewardedAd",null);C(this,"onStateChange");this.onStateChange=t;const e=Ge();this.isDouyin=!!e,this.layout=this.computeSafeLayout(),e&&(this.initShare(e),this.initRecorder(e),this.initSidebar(e),this.initLifecycle(e))}computeSafeLayout(){const t=Ge();if(t){const o=t.getSystemInfoSync(),c=o.windowWidth||390,l=o.windowHeight||844,h=Math.min(2,o.pixelRatio||2);let u=(o.statusBarHeight??o.safeArea?.top??44)+6,f=36,g=104;if(typeof t.getMenuButtonBoundingClientRect=="function")try{const m=t.getMenuButtonBoundingClientRect();m&&m.height>0&&(u=m.top,f=Math.max(32,m.height),g=Math.max(96,c-m.left+10))}catch{}const v=o.safeArea&&l>o.safeArea.bottom?Math.max(12,l-o.safeArea.bottom):18;return{width:c,height:l,dpr:h,topBarY:u,topBarHeight:f,capsuleReserveRight:g,bottomSafePad:v}}const e=typeof document<"u"?document.getElementById("douyin-canvas"):null,n=e&&e.clientWidth>0&&e.clientHeight>0?e.getBoundingClientRect():null,i=Math.round(n?n.width:typeof window<"u"?window.innerWidth:390),r=Math.round(n?n.height:typeof window<"u"?window.innerHeight:844),a=typeof window<"u"?Math.min(2,window.devicePixelRatio||1):1;return{width:i,height:r,dpr:a,topBarY:16,topBarHeight:36,capsuleReserveRight:96,bottomSafePad:16}}initShare(t){try{t.showShareMenu?.({withShareTicket:!0}),t.onShareAppMessage?.(()=>({title:"红薯捏捏研究所 · 8种超解压材质随便捏！",desc:"烤红薯、脆皮糖壳、动力流沙、拉丝黏液，戴耳机更治愈~"}))}catch{}}initRecorder(t){if(typeof t.getGameRecorderManager=="function")try{this.recorder=t.getGameRecorderManager(),this.recorder.onStart(()=>{this.recordState="recording",this.recordStartMs=Date.now(),this.recordElapsedSec=0,this.onStateChange?.()}),this.recorder.onStop(e=>{this.lastVideoPath=e.videoPath||"",(Date.now()-this.recordStartMs)/1e3<3?(this.recordState="idle",this.showToast("录屏不足 3 秒，再多捏一会吧~")):this.lastVideoPath?(this.recordState="ready",this.shareRecordedVideo()):this.recordState="idle",this.onStateChange?.()}),this.recorder.onError(()=>{this.recordState="idle",this.onStateChange?.()})}catch{this.recorder=null}}initSidebar(t){if(typeof t.checkScene=="function")try{t.checkScene({scene:"sidebar",success:e=>{this.sidebarAvailable=!!e.isExist,this.onStateChange?.()}})}catch{}}initLifecycle(t){t.onShow?.(e=>{e?.launch_from==="homepage"&&e?.location==="sidebar_card"&&(this.launchedFromSidebar=!0,this.showToast("欢迎从抖音侧边栏回到红薯工坊~"),this.onStateChange?.())})}tick(){let t=!1;if(this.recordState==="recording"){const e=Math.floor((Date.now()-this.recordStartMs)/1e3);e!==this.recordElapsedSec&&(this.recordElapsedSec=e,t=!0)}this.toastText&&Date.now()>=this.toastExpireAt&&(this.toastText="",t=!0),t&&this.onStateChange?.()}toggleRecording(){if(!this.recorder){this.showToast(this.isDouyin?"当前版本暂不支持录屏":"抖音真机支持一键拍捏捏视频发抖音");return}this.recordState==="recording"?this.recorder.stop():(this.lastVideoPath="",this.recorder.start({duration:45}))}shareRecordedVideo(){const t=Ge();!t?.shareAppMessage||!this.lastVideoPath||t.shareAppMessage({channel:"video",title:"红薯捏捏研究所 · 超解压 ASMR 捏捏乐",extra:{videoPath:this.lastVideoPath,videoTopics:["红薯捏捏研究所","解压捏捏乐","ASMR解压","抖音小游戏"],hashtag_list:["红薯捏捏研究所","解压捏捏乐","ASMR"]},success:()=>{this.recordState="idle",this.showToast("发布成功，感谢分享！"),this.onStateChange?.()},fail:()=>{this.recordState="idle",this.onStateChange?.()}})}openSidebarRevisit(){const t=Ge();if(!t?.navigateToScene){this.showToast("请在抖音 App 内从侧边栏复访");return}t.navigateToScene({scene:"sidebar",fail:()=>{this.showToast("从抖音首页左上角侧边栏可快速复访")}})}showRewardedAd(t,e){const n=Ge();if(!n?.createRewardedVideoAd||!t||t.startsWith("REPLACE_")){e();return}try{this.rewardedAd||(this.rewardedAd=n.createRewardedVideoAd({adUnitId:t}),this.rewardedAd.onClose(i=>{i?.isEnded&&e()})),this.rewardedAd.show().catch(()=>{this.rewardedAd?.load().then(()=>this.rewardedAd?.show()).catch(()=>{})})}catch{e()}}showToast(t){const e=Ge();if(e?.showToast){e.showToast({title:t,icon:"none",duration:1800});return}this.toastText=t,this.toastExpireAt=Date.now()+2e3,this.onStateChange?.()}}const Je=[{id:"roasted-sweet-potato",name:"原味烤红薯",enName:"Oven-Baked Honey Sweet Potato",series:"真实窑烤系列",rarity:"经典",materialKind:"soft-dough",materialLabel:"窑烤流油 · 软糯慢回弹",feelTags:["真实薯皮肌理","焦糖流油","深陷慢回弹"],tagline:"1:1 还原炭炉窑烤流油蜜薯，皱纹焦皮下是烫手软糯的纤维蜜肉",description:"紫红焦褐的干脆烤薯皮带有真实芽眼、收缩皱纹与焦糖烤斑，裂口处渗出亮晶晶的琥珀糖油，指尖按下呈现真实的记忆慢回弹。",hasCrispyShell:!1,defaultPhysics:{softness:.88,elasticity:.22,viscosity:.92,resistance:.34,recovery:.18,friction:.62,brittleness:0},palette:{primary:"#8A3B31",secondary:"#4E201C",highlight:"#F6AA1C",accent:"#C96A0C",plateTint:"#D9C3A8",studioBgTop:"#F3EAE0",studioBgBottom:"#DFCEBA"}},{id:"crispy-sweet-potato",name:"脆皮红薯",enName:"Candied Amber Sweet Potato",series:"真实窑烤系列",rarity:"人气",materialKind:"crispy-wax",materialLabel:"冰糖脆壳 · 蜜心薯肉",feelTags:["清脆裂纹","碎片可碾","去皮流蜜薯肉"],tagline:"透亮琥珀焦糖脆壳裹着去皮烤蜜薯，敲碎后碎片可继续碾碎扫开",description:"手工蘸裹的晶透焦糖糖壳按压会从指尖蔓延随机蛛网裂纹；彻底碎裂后露出纤维分明、湿润软糯的去皮烤红薯芯，盘中碎片可反复碾压。",hasCrispyShell:!0,defaultPhysics:{softness:.95,elasticity:.36,viscosity:.8,resistance:.2,recovery:.34,friction:.36,brittleness:.78},palette:{primary:"#C97524",secondary:"#8F4410",highlight:"#F6C46A",accent:"#D48735",plateTint:"#393432",studioBgTop:"#F0EAE1",studioBgBottom:"#D9CCBD"}},{id:"purple-yam-cream",name:"紫薯奶油",enName:"Purple Sweet Potato Mont Blanc",series:"手作甜品系列",rarity:"手作",materialKind:"cream",materialLabel:"细腻紫薯泥 · 鲜奶油",feelTags:["天然花青素紫","丝滑拉扯","轻盈微泡"],tagline:"现碾天然紫薯泥与低糖动物淡奶油的细腻裱花，指尖拉扯顺滑绵密",description:"深邃真实的天然紫薯泥肌理搭配本色动物奶油螺旋裱花，极低阻力柔滑延展，揉捏拉扯时释放细腻奶泡手感。",hasCrispyShell:!1,defaultPhysics:{softness:.92,elasticity:.48,viscosity:.62,resistance:.14,recovery:.46,friction:.24,brittleness:0},palette:{primary:"#6E4380",secondary:"#4A2859",highlight:"#F5EEE3",accent:"#8E64A0",plateTint:"#3E393B",studioBgTop:"#EEEBE8",studioBgBottom:"#D7D0CE"}},{id:"peach-jelly",name:"蜜桃果冻",enName:"Hakuto White Peach Jelly",series:"手作甜品系列",rarity:"限定",materialKind:"jelly",materialLabel:"冰镇白桃 · 晶透 Q 弹",feelTags:["真实白桃透光","高频晃动","冷露水珠"],tagline:"冰镇白桃果冻的自然乳白到桃红渐变，轻轻一触便高频颤动溅起冷露",description:"清透玻璃感的日式白桃蒟蒻果冻，带细腻冷露水膜与高折射透光效果，超高弹性与超低阻尼呈现真实果冻连绵震颤。",hasCrispyShell:!1,defaultPhysics:{softness:.76,elasticity:.98,viscosity:.08,resistance:.4,recovery:.96,friction:.12,brittleness:0},palette:{primary:"#DC8B8E",secondary:"#C46670",highlight:"#F5EFE5",accent:"#E39FA1",plateTint:"#3D3837",studioBgTop:"#F0ECE7",studioBgBottom:"#DAD0CA"}}],Ke=Je.reduce((s,t)=>(s[t.id]=t,s),{}),Pr=[{materialId:"slow-foam",name:"慢回弹海绵",coreParams:{softness:.9,stiffness:.18,elasticity:.48,damping:.88,recoverySpeed:.22,stretchability:.55,viscosity:.65,cohesion:.82,friction:.68,volumePreservation:.68,surfaceGloss:.06,translucency:0,granularity:.32,internalMobility:.18},visualProfile:{roughnessBase:.93,roughnessScale:1,clearcoat:.02,clearcoatRoughness:.82,transmission:0,thickness:0,ior:1.38,sheen:.22,sheenRoughness:.92,sheenColor:"#F4E6D6",emissiveTint:"#000000",emissiveIntensity:0,attenuationColor:"#FFFFFF",attenuationDistance:2,envMapIntensity:.68,pressDarkening:.26,rimTranslucency:0,surfaceTint:"#EFE3D4",surfaceTintStrength:.06,saturationScale:.96,lightnessShift:0},surfaceProfile:{microTextureId:"slow-foam",primaryTextureLabel:"不规则开孔微泡",secondaryTextureLabel:"细微纤维哑光",microNormalStrength:.92,triplanarScale:6.2,microRoughnessWeight:.32,microAlbedoWeight:.28,baseNormalRetention:.78,wetness:.04,friction:.68,granularity:.32},deformationProfile:{behaviorMode:"foam",indentDepthScale:1.18,indentRadiusScale:1.08,bulgeRatio:.38,wholeBodySquash:.92,plasticRetention:.04,rimCrispness:.28,stretchScale:.68,stickyTether:.08},recoveryProfile:{recoveryDurationSec:[1.2,2.5],dampingBoost:1.42,jiggleCycles:.32,overshoot:0,secondaryRebound:.24,reflowRate:.32},internalProfile:{structureKind:"foam-pores",internalMobility:.18,bubbleCount:0,flowIntensity:0,scatterIntensity:.06,strandCount:0,strandMaxLength:0,strandBreakLength:0},audioProfile:{kind:"soft-dough",presetId:"slow-foam",summary:"轻柔海绵压缩 · 缓慢纤维回弹",pitchBias:.95,loudnessTrim:1,wetnessGain:.06,stretchGain:.7,granularityGain:.12,airGain:.86,actions:{lightPress:"轻柔海绵压缩",heavyPress:"低沉开孔挤压",drag:"柔软纤维摩擦",release:"缓慢回弹吸气摩擦"}},bagInteractionProfile:{filmFollowRate:11.5,filmRecoveryBoost:1.55,filmPhaseLag:.08,filmWrinkleScale:.95,filmDragCoupling:.45,bulgeLiftScale:.92,containPadding:.017},uiMeta:{shortTag:"微孔哑光 · 三段慢回弹",description:"自然哑光开孔微泡质地，按压深陷且受压微暗，松手后经历缓慢回升与轻微二次回弹。",experienceTip:"长按感受深陷与缓慢三段恢复",surfaceTextureSummary:"细密不规则微孔 + 轻纤维哑光",audioSummary:"柔和海绵压缩 + 缓慢恢复摩擦",swatchGradient:"radial-gradient(circle at 30% 28%, #E6B084, #A96342 68%, #733A26)",swatchPattern:"pores"}},{materialId:"bouncy-jelly",name:"Q弹果冻",coreParams:{softness:.82,stiffness:.25,elasticity:.92,damping:.22,recoverySpeed:.92,stretchability:.55,viscosity:.35,cohesion:.92,friction:.14,volumePreservation:.94,surfaceGloss:.84,translucency:.76,granularity:.04,internalMobility:.78},visualProfile:{roughnessBase:.11,roughnessScale:.16,clearcoat:.74,clearcoatRoughness:.11,transmission:.66,thickness:1.35,ior:1.36,sheen:0,sheenRoughness:.35,sheenColor:"#FFE8EE",emissiveTint:"#F9A9B5",emissiveIntensity:.065,attenuationColor:"#FF92A2",attenuationDistance:1.4,envMapIntensity:1.55,pressDarkening:.04,rimTranslucency:.58,surfaceTint:"#FFDCE2",surfaceTintStrength:.16,saturationScale:1.08,lightnessShift:.05},surfaceProfile:{microTextureId:"bouncy-jelly",primaryTextureLabel:"半透明内色深浅",secondaryTextureLabel:"微气泡散射层",microNormalStrength:.24,triplanarScale:4,microRoughnessWeight:.12,microAlbedoWeight:.14,baseNormalRetention:.34,wetness:.86,friction:.14,granularity:.04},deformationProfile:{behaviorMode:"jelly",indentDepthScale:1.02,indentRadiusScale:.96,bulgeRatio:.58,wholeBodySquash:1.42,plasticRetention:0,rimCrispness:.55,stretchScale:.76,stickyTether:.02},recoveryProfile:{recoveryDurationSec:[.25,.65],dampingBoost:.52,jiggleCycles:1.65,overshoot:.38,secondaryRebound:0,reflowRate:1.85},internalProfile:{structureKind:"jelly-flow",internalMobility:.78,bubbleCount:16,flowIntensity:.82,scatterIntensity:.78,strandCount:0,strandMaxLength:0,strandBreakLength:0},audioProfile:{kind:"jelly",presetId:"bouncy-jelly",summary:"湿润轻挤压 · Q弹高频晃动回弹",pitchBias:1.05,loudnessTrim:.96,wetnessGain:.84,stretchGain:.82,granularityGain:0,airGain:.18,actions:{lightPress:"湿润轻响触感",heavyPress:"饱满Q弹挤压",drag:"内部果冻晃动",release:"快速弹性过冲回弹"}},bagInteractionProfile:{filmFollowRate:18,filmRecoveryBoost:.88,filmPhaseLag:.34,filmWrinkleScale:.82,filmDragCoupling:.32,bulgeLiftScale:1.12,containPadding:.016},uiMeta:{shortTag:"半透边缘散射 · 快速过冲回弹",description:"边缘透光且含动态内部流动层，按压周围明显鼓起、松手快速弹性过冲并连绵晃动。",experienceTip:"快速按压并松手，观察弹性过冲与内部晃动",surfaceTextureSummary:"半透明内层流动 + 柔和湿润高光",audioSummary:"润泽挤压 + 弹性晃动回弹",swatchGradient:"radial-gradient(circle at 28% 26%, #FFF1F4, #F8B0BC 52%, #DE6F82)",swatchPattern:"jelly"}},{materialId:"stretchy-slime",name:"拉丝黏液",coreParams:{softness:.95,stiffness:.08,elasticity:.3,damping:.85,recoverySpeed:.28,stretchability:.98,viscosity:.95,cohesion:.78,friction:.2,volumePreservation:.86,surfaceGloss:.96,translucency:.38,granularity:.02,internalMobility:.94},visualProfile:{roughnessBase:.075,roughnessScale:.12,clearcoat:1,clearcoatRoughness:.03,transmission:.34,thickness:.9,ior:1.44,sheen:0,sheenRoughness:.22,sheenColor:"#FFF5E4",emissiveTint:"#F2C07E",emissiveIntensity:.04,attenuationColor:"#EEB065",attenuationDistance:1.55,envMapIntensity:2.05,pressDarkening:.06,rimTranslucency:.42,surfaceTint:"#FFE9C6",surfaceTintStrength:.12,saturationScale:1.06,lightnessShift:.03},surfaceProfile:{microTextureId:"stretchy-slime",primaryTextureLabel:"连续湿润流动纹路",secondaryTextureLabel:"镜面水润反光膜",microNormalStrength:.46,triplanarScale:3.6,microRoughnessWeight:.1,microAlbedoWeight:.16,baseNormalRetention:.38,wetness:1,friction:.2,granularity:.02},deformationProfile:{behaviorMode:"slime",indentDepthScale:1.12,indentRadiusScale:1.18,bulgeRatio:.56,wholeBodySquash:.82,plasticRetention:.14,rimCrispness:.24,stretchScale:2.25,stickyTether:.92},recoveryProfile:{recoveryDurationSec:[1,2.5],dampingBoost:1.24,jiggleCycles:.52,overshoot:.06,secondaryRebound:0,reflowRate:.34},internalProfile:{structureKind:"slime-strands",internalMobility:.94,bubbleCount:10,flowIntensity:.92,scatterIntensity:.44,strandCount:5,strandMaxLength:.62,strandBreakLength:.56},audioProfile:{kind:"slime",presetId:"stretchy-slime",summary:"细腻黏连拉伸 · 断丝轻响回流",pitchBias:1,loudnessTrim:.94,wetnessGain:.95,stretchGain:1.32,granularityGain:0,airGain:.24,actions:{lightPress:"细腻湿润黏连",heavyPress:"柔软黏液扩散挤压",drag:"拉丝延展与断丝分离",release:"缓慢聚拢回流"}},bagInteractionProfile:{filmFollowRate:13.5,filmRecoveryBoost:1.18,filmPhaseLag:.16,filmWrinkleScale:.92,filmDragCoupling:.72,bulgeLiftScale:1.04,containPadding:.02},uiMeta:{shortTag:"水润流纹 · 多股黏丝拉扯",badge:"高延展",description:"表面湿润连续反光，按压向四周摊开，拖动拉出粗细不一的黏液连接并在极限处自然断开回缩。",experienceTip:"按住拖动，体验多股黏性拉丝与断丝回流",surfaceTextureSummary:"流动纹路 + 湿润连续高光",audioSummary:"细腻黏连 + 柔韧拉丝 + 短促断丝",swatchGradient:"radial-gradient(circle at 26% 24%, #FFF2CF, #EBA74D 56%, #B86E1D)",swatchPattern:"slime"}},{materialId:"mochi-dough",name:"糯米团子",coreParams:{softness:.85,stiffness:.22,elasticity:.68,damping:.62,recoverySpeed:.54,stretchability:.82,viscosity:.55,cohesion:.94,friction:.54,volumePreservation:.9,surfaceGloss:.14,translucency:.08,granularity:.18,internalMobility:.42},visualProfile:{roughnessBase:.84,roughnessScale:.92,clearcoat:.06,clearcoatRoughness:.58,transmission:0,thickness:0,ior:1.39,sheen:.82,sheenRoughness:.78,sheenColor:"#FFFDF7",emissiveTint:"#FFF6E8",emissiveIntensity:.015,attenuationColor:"#FFF7EC",attenuationDistance:1.9,envMapIntensity:.8,pressDarkening:.1,rimTranslucency:.12,surfaceTint:"#FFFBF3",surfaceTintStrength:.18,saturationScale:.88,lightnessShift:.07},surfaceProfile:{microTextureId:"mochi-dough",primaryTextureLabel:"细腻糯米粉感哑光",secondaryTextureLabel:"局部柔润微粒",microNormalStrength:.62,triplanarScale:8.5,microRoughnessWeight:.28,microAlbedoWeight:.2,baseNormalRetention:.58,wetness:.1,friction:.54,granularity:.18},deformationProfile:{behaviorMode:"mochi",indentDepthScale:.98,indentRadiusScale:1.04,bulgeRatio:.56,wholeBodySquash:1.04,plasticRetention:.16,rimCrispness:.26,stretchScale:1.56,stickyTether:.46},recoveryProfile:{recoveryDurationSec:[.7,1.4],dampingBoost:1.02,jiggleCycles:.82,overshoot:.08,secondaryRebound:.06,reflowRate:.68},internalProfile:{structureKind:"mochi-gluten",internalMobility:.42,bubbleCount:0,flowIntensity:.22,scatterIntensity:.22,strandCount:0,strandMaxLength:0,strandBreakLength:0},audioProfile:{kind:"mochi",presetId:"mochi-dough",summary:"柔韧筋道挤压 · 细微黏弹摩擦",pitchBias:.94,loudnessTrim:1,wetnessGain:.18,stretchGain:.96,granularityGain:.1,airGain:.35,actions:{lightPress:"细腻粉感轻压",heavyPress:"圆润柔韧压缩",drag:"筋道黏弹拉扯摩擦",release:"软弹缓和回正"}},bagInteractionProfile:{filmFollowRate:13,filmRecoveryBoost:1.12,filmPhaseLag:.12,filmWrinkleScale:1.28,filmDragCoupling:.68,bulgeLiftScale:1.06,containPadding:.017},uiMeta:{shortTag:"柔粉哑光 · 圆润韧性拉扯",description:"细腻糯米粉质感与局部微润光泽，按压形成圆润凹陷并保留轻微指印，拉扯柔韧不断面。",experienceTip:"轻按后向一侧缓慢拉扯，感受粉感韧性缩回",surfaceTextureSummary:"细腻粉感哑光 + 局部柔润微粒",audioSummary:"柔和挤压 + 细微黏弹摩擦",swatchGradient:"radial-gradient(circle at 32% 28%, #FFFFFF, #F3E8D8 65%, #D9C4AA)",swatchPattern:"powder"}},{materialId:"whipped-cream",name:"绵密奶油",coreParams:{softness:.88,stiffness:.15,elasticity:.2,damping:.9,recoverySpeed:.26,stretchability:.65,viscosity:.82,cohesion:.72,friction:.28,volumePreservation:.88,surfaceGloss:.28,translucency:.02,granularity:.14,internalMobility:.64},visualProfile:{roughnessBase:.54,roughnessScale:.68,clearcoat:.14,clearcoatRoughness:.48,transmission:0,thickness:0,ior:1.4,sheen:.58,sheenRoughness:.62,sheenColor:"#FFF7EE",emissiveTint:"#000000",emissiveIntensity:0,attenuationColor:"#FAF2E8",attenuationDistance:2,envMapIntensity:.96,pressDarkening:.12,rimTranslucency:.04,surfaceTint:"#FBF5EE",surfaceTintStrength:.15,saturationScale:.9,lightnessShift:.04},surfaceProfile:{microTextureId:"whipped-cream",primaryTextureLabel:"自然裱花丝滑纹",secondaryTextureLabel:"细密微泡体积感",microNormalStrength:.84,triplanarScale:5.4,microRoughnessWeight:.24,microAlbedoWeight:.18,baseNormalRetention:.52,wetness:.28,friction:.28,granularity:.14},deformationProfile:{behaviorMode:"cream",indentDepthScale:1.16,indentRadiusScale:1.06,bulgeRatio:.68,wholeBodySquash:.88,plasticRetention:.54,rimCrispness:.48,stretchScale:1.08,stickyTether:.32},recoveryProfile:{recoveryDurationSec:[1,2],dampingBoost:1.56,jiggleCycles:.28,overshoot:0,secondaryRebound:0,reflowRate:.24},internalProfile:{structureKind:"cream-whirl",internalMobility:.64,bubbleCount:0,flowIntensity:.32,scatterIntensity:.14,strandCount:0,strandMaxLength:0,strandBreakLength:0},audioProfile:{kind:"cream",presetId:"whipped-cream",summary:"低沉绵密挤压 · 柔滑堆积摩擦",pitchBias:.98,loudnessTrim:1.02,wetnessGain:.36,stretchGain:.88,granularityGain:.06,airGain:.46,actions:{lightPress:"绵密丝滑摩擦",heavyPress:"低沉柔软挤压堆积",drag:"短距柔滑奶油抹推",release:"轻微形态滞留回复"}},bagInteractionProfile:{filmFollowRate:12,filmRecoveryBoost:1.25,filmPhaseLag:.1,filmWrinkleScale:1.1,filmDragCoupling:.54,bulgeLiftScale:1.24,containPadding:.018},uiMeta:{shortTag:"裱花微泡 · 挤压堆积留形",description:"丝绒细腻奶油裱花纹理，按压局部塌陷并向四周柔软堆积起褶，保留部分挤压形态直至重捏。",experienceTip:"重压并轻推，感受奶油塌陷堆积与留形",surfaceTextureSummary:"自然裱花纹路 + 细密气泡体积感",audioSummary:"低沉柔软挤压 + 绵密堆积摩擦",swatchGradient:"radial-gradient(circle at 30% 28%, #FFFDFB, #EAE0F2 56%, #B494C8)",swatchPattern:"cream"}},{materialId:"kinetic-sand",name:"动力流沙",coreParams:{softness:.55,stiffness:.6,elasticity:.12,damping:.8,recoverySpeed:.08,stretchability:.18,viscosity:.45,cohesion:.42,friction:.88,volumePreservation:.72,surfaceGloss:.04,translucency:0,granularity:.98,internalMobility:.85},visualProfile:{roughnessBase:.96,roughnessScale:1.05,clearcoat:0,clearcoatRoughness:.95,transmission:0,thickness:0,ior:1.48,sheen:.24,sheenRoughness:.94,sheenColor:"#FDE6BE",emissiveTint:"#000000",emissiveIntensity:0,attenuationColor:"#DFB274",attenuationDistance:2,envMapIntensity:.64,pressDarkening:.34,rimTranslucency:0,surfaceTint:"#E8C690",surfaceTintStrength:.26,saturationScale:.92,lightnessShift:.02},surfaceProfile:{microTextureId:"kinetic-sand",primaryTextureLabel:"多尺度不规则石英沙粒",secondaryTextureLabel:"颗粒间自然阴影与压实感",microNormalStrength:1.55,triplanarScale:11.5,microRoughnessWeight:.36,microAlbedoWeight:.46,baseNormalRetention:.42,wetness:.02,friction:.88,granularity:.98},deformationProfile:{behaviorMode:"sand",indentDepthScale:1.24,indentRadiusScale:.92,bulgeRatio:.74,wholeBodySquash:.52,plasticRetention:.94,rimCrispness:.86,stretchScale:.28,stickyTether:.02},recoveryProfile:{recoveryDurationSec:[2.2,4],dampingBoost:2.1,jiggleCycles:.08,overshoot:0,secondaryRebound:0,reflowRate:.04},internalProfile:{structureKind:"sand-grains",internalMobility:.85,bubbleCount:0,flowIntensity:0,scatterIntensity:0,strandCount:0,strandMaxLength:0,strandBreakLength:0},audioProfile:{kind:"sand",presetId:"kinetic-sand",summary:"细腻沙沙颗粒摩擦 · 压实低沉沙响",pitchBias:1,loudnessTrim:.95,wetnessGain:.02,stretchGain:1.15,granularityGain:1,airGain:.1,actions:{lightPress:"细小颗粒轻触沙响",heavyPress:"颗粒压实低沉挤压",drag:"细腻沙沙颗粒摩擦",release:"细碎颗粒滑动与重塑流动"}},bagInteractionProfile:{filmFollowRate:14.5,filmRecoveryBoost:1.35,filmPhaseLag:.04,filmWrinkleScale:1.05,filmDragCoupling:.22,bulgeLiftScale:1.32,containPadding:.02},uiMeta:{shortTag:"分级颗粒 · 压实定型不弹回",badge:"可压成沙",description:"哑光多尺度细沙颗粒结构，按压发生颗粒位移、受压压实与边缘堆沙且保留指印，点「重捏」聚沙复原。",experienceTip:"按压压实成型，再点「重捏」观察颗粒聚拢复原",surfaceTextureSummary:"分级不规则沙粒 + 颗粒间自然阴影",audioSummary:"细沙沙沙摩擦 + 压实颗粒声",swatchGradient:"radial-gradient(circle at 30% 28%, #F8DFB4, #D5A362 62%, #9A6733)",swatchPattern:"sand"}},{materialId:"crystal-putty",name:"水晶冰泥",coreParams:{softness:.72,stiffness:.42,elasticity:.7,damping:.42,recoverySpeed:.66,stretchability:.52,viscosity:.4,cohesion:.9,friction:.18,volumePreservation:.88,surfaceGloss:.95,translucency:.82,granularity:.26,internalMobility:.56},visualProfile:{roughnessBase:.055,roughnessScale:.1,clearcoat:1,clearcoatRoughness:.025,transmission:.74,thickness:1.48,ior:1.49,sheen:0,sheenRoughness:.18,sheenColor:"#F0FAFF",emissiveTint:"#BCE4FA",emissiveIntensity:.048,attenuationColor:"#A9D6F2",attenuationDistance:1.75,envMapIntensity:2.15,pressDarkening:.05,rimTranslucency:.68,surfaceTint:"#DFF3FF",surfaceTintStrength:.22,saturationScale:.96,lightnessShift:.07},surfaceProfile:{microTextureId:"crystal-putty",primaryTextureLabel:"细微冰晶折光纹",secondaryTextureLabel:"不规则内嵌气泡折射",microNormalStrength:.54,triplanarScale:6.8,microRoughnessWeight:.16,microAlbedoWeight:.22,baseNormalRetention:.3,wetness:.9,friction:.18,granularity:.26},deformationProfile:{behaviorMode:"crystal",indentDepthScale:.84,indentRadiusScale:.82,bulgeRatio:.46,wholeBodySquash:.76,plasticRetention:.04,rimCrispness:.78,stretchScale:.78,stickyTether:.22},recoveryProfile:{recoveryDurationSec:[.5,1],dampingBoost:.84,jiggleCycles:1.05,overshoot:.18,secondaryRebound:0,reflowRate:.94},internalProfile:{structureKind:"crystal-bubbles",internalMobility:.56,bubbleCount:42,flowIntensity:.42,scatterIntensity:.88,strandCount:0,strandMaxLength:0,strandBreakLength:0},audioProfile:{kind:"crystal",presetId:"crystal-putty",summary:"轻微晶体摩擦 · 紧实柔韧挤压",pitchBias:1.14,loudnessTrim:.94,wetnessGain:.62,stretchGain:.9,granularityGain:.44,airGain:.14,actions:{lightPress:"清冽微晶轻触摩擦",heavyPress:"紧实柔韧冰泥挤压",drag:"细腻冰晶滑移摩擦",release:"清透弹性微颤恢复"}},bagInteractionProfile:{filmFollowRate:16.5,filmRecoveryBoost:1.02,filmPhaseLag:.18,filmWrinkleScale:1.24,filmDragCoupling:.48,bulgeLiftScale:.98,containPadding:.017},uiMeta:{shortTag:"冰晶气泡 · 紧实清透微脆感",description:"晶莹半透且内部悬浮大小不一的灵动气泡与冰晶细纹，按压比果冻更紧实明确，恢复带轻微弹性晃动。",experienceTip:"慢压并近距离观察内部不规则气泡随形变滑移",surfaceTextureSummary:"冰晶细纹 + 不规则内部气泡折射",audioSummary:"轻微晶体摩擦 + 紧实挤压微弹",swatchGradient:"radial-gradient(circle at 26% 24%, #F4FBFF, #A8D9F6 54%, #5A9AC8)",swatchPattern:"crystal"}},{materialId:"cloud-mousse",name:"云朵慕斯",coreParams:{softness:.96,stiffness:.12,elasticity:.4,damping:.8,recoverySpeed:.25,stretchability:.42,viscosity:.7,cohesion:.68,friction:.36,volumePreservation:.46,surfaceGloss:.04,translucency:.06,granularity:.24,internalMobility:.32},visualProfile:{roughnessBase:.9,roughnessScale:.98,clearcoat:0,clearcoatRoughness:.9,transmission:0,thickness:0,ior:1.34,sheen:.95,sheenRoughness:.86,sheenColor:"#FFFDF9",emissiveTint:"#FFF6EF",emissiveIntensity:.045,attenuationColor:"#FFF8F2",attenuationDistance:2,envMapIntensity:.62,pressDarkening:.14,rimTranslucency:.16,surfaceTint:"#FFF8F2",surfaceTintStrength:.3,saturationScale:.72,lightnessShift:.12},surfaceProfile:{microTextureId:"cloud-mousse",primaryTextureLabel:"超细空气微泡孔",secondaryTextureLabel:"轻盈蓬松起伏肌理",microNormalStrength:.58,triplanarScale:9.2,microRoughnessWeight:.24,microAlbedoWeight:.22,baseNormalRetention:.4,wetness:.03,friction:.36,granularity:.24},deformationProfile:{behaviorMode:"mousse",indentDepthScale:1.28,indentRadiusScale:1.34,bulgeRatio:.24,wholeBodySquash:1.12,plasticRetention:.08,rimCrispness:.12,stretchScale:.52,stickyTether:.12},recoveryProfile:{recoveryDurationSec:[1.2,2.2],dampingBoost:1.48,jiggleCycles:.24,overshoot:0,secondaryRebound:.05,reflowRate:.36},internalProfile:{structureKind:"mousse-cells",internalMobility:.32,bubbleCount:0,flowIntensity:.12,scatterIntensity:.34,strandCount:0,strandMaxLength:0,strandBreakLength:0},audioProfile:{kind:"mousse",presetId:"cloud-mousse",summary:"轻盈空气压缩 · 绵软慢恢复声",pitchBias:.9,loudnessTrim:1.04,wetnessGain:.08,stretchGain:.72,granularityGain:.08,airGain:1,actions:{lightPress:"轻盈空气微孔压缩",heavyPress:"蓬松大范围轻柔下陷",drag:"云感柔软绵密摩擦",release:"轻柔空气回充慢复原"}},bagInteractionProfile:{filmFollowRate:10.5,filmRecoveryBoost:.96,filmPhaseLag:.14,filmWrinkleScale:.76,filmDragCoupling:.36,bulgeLiftScale:.86,containPadding:.017},uiMeta:{shortTag:"低饱和微泡 · 极软云感慢压",description:"低饱和柔光云朵慕斯，超细微泡孔结构受压发生大范围平滑塌陷，松手轻柔回充不弹跳。",experienceTip:"轻触长按，感受大范围蓬松空气压缩与温柔回升",surfaceTextureSummary:"超细微小泡孔 + 轻盈不规则起伏",audioSummary:"柔和空气压缩 + 轻盈绵密慢恢复",swatchGradient:"radial-gradient(circle at 32% 28%, #FFFFFF, #FBF0E9 58%, #E6CFC2)",swatchPattern:"mousse"}}],Fe=Pr.reduce((s,t)=>(s[t.materialId]=t,s),{}),vn={"roasted-sweet-potato":"slow-foam","crispy-sweet-potato":"mochi-dough","purple-yam-cream":"whipped-cream","peach-jelly":"bouncy-jelly"};function th(s,t=0){const e=s.coreParams;return{softness:e.softness,elasticity:e.elasticity,viscosity:e.viscosity,resistance:e.stiffness,recovery:e.recoverySpeed,friction:e.friction,brittleness:t}}/**
 * @license
 * Copyright 2010-2024 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Dr="170",eh=0,Do=1,nh=2,Io=1,Lo=2,yn=3,In=0,Oe=1,be=2,Ln=0,gi=1,Fo=2,No=3,Uo=4,ih=5,Kn=100,sh=101,rh=102,ah=103,oh=104,ch=200,lh=201,hh=202,uh=203,Ir=204,Lr=205,dh=206,fh=207,ph=208,mh=209,gh=210,vh=211,yh=212,Mh=213,xh=214,Fr=0,Nr=1,Ur=2,vi=3,Br=4,Or=5,zr=6,Vr=7,Bo=0,_h=1,Sh=2,Fn=0,Th=1,bh=2,Eh=3,Oo=4,wh=5,Ah=6,Ch=7,zo=300,yi=301,Mi=302,kr=303,Gr=304,Rs=306,ce=1e3,xe=1001,Hr=1002,He=1003,Rh=1004,Ps=1005,Ce=1006,Wr=1007,Mn=1008,xn=1009,Vo=1010,ko=1011,Qi=1012,Xr=1013,Qn=1014,ln=1015,ts=1016,qr=1017,Yr=1018,xi=1020,Go=35902,Ho=1021,Wo=1022,We=1023,Xo=1024,qo=1025,_i=1026,Si=1027,Zr=1028,$r=1029,Yo=1030,jr=1031,Jr=1033,Ds=33776,Is=33777,Ls=33778,Fs=33779,Kr=35840,Qr=35841,ta=35842,ea=35843,na=36196,ia=37492,sa=37496,ra=37808,aa=37809,oa=37810,ca=37811,la=37812,ha=37813,ua=37814,da=37815,fa=37816,pa=37817,ma=37818,ga=37819,va=37820,ya=37821,Ns=36492,Ma=36494,xa=36495,Zo=36283,_a=36284,Sa=36285,Ta=36286,Ph=3200,Dh=3201,$o=0,Ih=1,Nn="",le="srgb",Ti="srgb-linear",Us="linear",ie="srgb",bi=7680,jo=519,Lh=512,Fh=513,Nh=514,Jo=515,Uh=516,Bh=517,Oh=518,zh=519,Ko=35044,Vh=35048,Qo="300 es",_n=2e3,Bs=2001;class Ei{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const i=this._listeners[t];if(i!==void 0){const r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}}const Re=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];let tc=1234567;const es=Math.PI/180,ns=180/Math.PI;function ti(){const s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Re[s&255]+Re[s>>8&255]+Re[s>>16&255]+Re[s>>24&255]+"-"+Re[t&255]+Re[t>>8&255]+"-"+Re[t>>16&15|64]+Re[t>>24&255]+"-"+Re[e&63|128]+Re[e>>8&255]+"-"+Re[e>>16&255]+Re[e>>24&255]+Re[n&255]+Re[n>>8&255]+Re[n>>16&255]+Re[n>>24&255]).toLowerCase()}function _e(s,t,e){return Math.max(t,Math.min(e,s))}function ba(s,t){return(s%t+t)%t}function kh(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function Gh(s,t,e){return s!==t?(e-s)/(t-s):0}function is(s,t,e){return(1-e)*s+e*t}function Hh(s,t,e,n){return is(s,t,1-Math.exp(-e*n))}function Wh(s,t=1){return t-Math.abs(ba(s,t*2)-t)}function Xh(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function qh(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function Yh(s,t){return s+Math.floor(Math.random()*(t-s+1))}function Zh(s,t){return s+Math.random()*(t-s)}function $h(s){return s*(.5-Math.random())}function jh(s){s!==void 0&&(tc=s);let t=tc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Jh(s){return s*es}function Kh(s){return s*ns}function Qh(s){return(s&s-1)===0&&s!==0}function tu(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function eu(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function nu(s,t,e,n,i){const r=Math.cos,a=Math.sin,o=r(e/2),c=a(e/2),l=r((t+n)/2),h=a((t+n)/2),d=r((t-n)/2),u=a((t-n)/2),f=r((n-t)/2),g=a((n-t)/2);switch(i){case"XYX":s.set(o*h,c*d,c*u,o*l);break;case"YZY":s.set(c*u,o*h,c*d,o*l);break;case"ZXZ":s.set(c*d,c*u,o*h,o*l);break;case"XZX":s.set(o*h,c*g,c*f,o*l);break;case"YXY":s.set(c*f,o*h,c*g,o*l);break;case"ZYZ":s.set(c*g,c*f,o*h,o*l);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function wi(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return s/4294967295;case Uint16Array:return s/65535;case Uint8Array:return s/255;case Int32Array:return Math.max(s/2147483647,-1);case Int16Array:return Math.max(s/32767,-1);case Int8Array:return Math.max(s/127,-1);default:throw new Error("Invalid component type.")}}function Ne(s,t){switch(t.constructor){case Float32Array:return s;case Uint32Array:return Math.round(s*4294967295);case Uint16Array:return Math.round(s*65535);case Uint8Array:return Math.round(s*255);case Int32Array:return Math.round(s*2147483647);case Int16Array:return Math.round(s*32767);case Int8Array:return Math.round(s*127);default:throw new Error("Invalid component type.")}}const ht={DEG2RAD:es,RAD2DEG:ns,generateUUID:ti,clamp:_e,euclideanModulo:ba,mapLinear:kh,inverseLerp:Gh,lerp:is,damp:Hh,pingpong:Wh,smoothstep:Xh,smootherstep:qh,randInt:Yh,randFloat:Zh,randFloatSpread:$h,seededRandom:jh,degToRad:Jh,radToDeg:Kh,isPowerOfTwo:Qh,ceilPowerOfTwo:tu,floorPowerOfTwo:eu,setQuaternionFromProperEuler:nu,normalize:Ne,denormalize:wi};class Tt{constructor(t=0,e=0){Tt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(_e(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class qt{constructor(t,e,n,i,r,a,o,c,l){qt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,c,l)}set(t,e,n,i,r,a,o,c,l){const h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],d=n[7],u=n[2],f=n[5],g=n[8],v=i[0],m=i[3],p=i[6],M=i[1],x=i[4],y=i[7],T=i[2],S=i[5],P=i[8];return r[0]=a*v+o*M+c*T,r[3]=a*m+o*x+c*S,r[6]=a*p+o*y+c*P,r[1]=l*v+h*M+d*T,r[4]=l*m+h*x+d*S,r[7]=l*p+h*y+d*P,r[2]=u*v+f*M+g*T,r[5]=u*m+f*x+g*S,r[8]=u*p+f*y+g*P,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*a*h-e*o*l-n*r*h+n*o*c+i*r*l-i*a*c}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],d=h*a-o*l,u=o*c-h*r,f=l*r-a*c,g=e*d+n*u+i*f;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);const v=1/g;return t[0]=d*v,t[1]=(i*l-h*n)*v,t[2]=(o*n-i*a)*v,t[3]=u*v,t[4]=(h*e-i*c)*v,t[5]=(i*r-o*e)*v,t[6]=f*v,t[7]=(n*c-l*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){const c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+t,-i*l,i*c,-i*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Ea.makeScale(t,e)),this}rotate(t){return this.premultiply(Ea.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ea.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Ea=new qt;function ec(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function Os(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function iu(){const s=Os("canvas");return s.style.display="block",s}const nc={};function ss(s){s in nc||(nc[s]=!0,console.warn(s))}function su(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function ru(s){const t=s.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function au(s){const t=s.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}const Jt={enabled:!0,workingColorSpace:Ti,spaces:{},convert:function(s,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ie&&(s.r=Sn(s.r),s.g=Sn(s.g),s.b=Sn(s.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(s.applyMatrix3(this.spaces[t].toXYZ),s.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ie&&(s.r=Ai(s.r),s.g=Ai(s.g),s.b=Ai(s.b))),s},fromWorkingColorSpace:function(s,t){return this.convert(s,this.workingColorSpace,t)},toWorkingColorSpace:function(s,t){return this.convert(s,t,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Nn?Us:this.spaces[s].transfer},getLuminanceCoefficients:function(s,t=this.workingColorSpace){return s.fromArray(this.spaces[t].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,t,e){return s.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}};function Sn(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Ai(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}const ic=[.64,.33,.3,.6,.15,.06],sc=[.2126,.7152,.0722],rc=[.3127,.329],ac=new qt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),oc=new qt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);Jt.define({[Ti]:{primaries:ic,whitePoint:rc,transfer:Us,toXYZ:ac,fromXYZ:oc,luminanceCoefficients:sc,workingColorSpaceConfig:{unpackColorSpace:le},outputColorSpaceConfig:{drawingBufferColorSpace:le}},[le]:{primaries:ic,whitePoint:rc,transfer:ie,toXYZ:ac,fromXYZ:oc,luminanceCoefficients:sc,outputColorSpaceConfig:{drawingBufferColorSpace:le}}});let Ci;class ou{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ci===void 0&&(Ci=Os("canvas")),Ci.width=t.width,Ci.height=t.height;const n=Ci.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ci}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Os("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=Sn(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Sn(e[n]/255)*255):e[n]=Sn(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let cu=0;class cc{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:cu++}),this.uuid=ti(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(wa(i[a].image)):r.push(wa(i[a]))}else r=wa(i);n.url=r}return e||(t.images[this.uuid]=n),n}}function wa(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?ou.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let lu=0;class Pe extends Ei{constructor(t=Pe.DEFAULT_IMAGE,e=Pe.DEFAULT_MAPPING,n=xe,i=xe,r=Ce,a=Mn,o=We,c=xn,l=Pe.DEFAULT_ANISOTROPY,h=Nn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:lu++}),this.uuid=ti(),this.name="",this.source=new cc(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new Tt(0,0),this.repeat=new Tt(1,1),this.center=new Tt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new qt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==zo)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ce:t.x=t.x-Math.floor(t.x);break;case xe:t.x=t.x<0?0:1;break;case Hr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ce:t.y=t.y-Math.floor(t.y);break;case xe:t.y=t.y<0?0:1;break;case Hr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}}Pe.DEFAULT_IMAGE=null,Pe.DEFAULT_MAPPING=zo,Pe.DEFAULT_ANISOTROPY=1;class me{constructor(t=0,e=0,n=0,i=1){me.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r;const c=t.elements,l=c[0],h=c[4],d=c[8],u=c[1],f=c[5],g=c[9],v=c[2],m=c[6],p=c[10];if(Math.abs(h-u)<.01&&Math.abs(d-v)<.01&&Math.abs(g-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(d+v)<.1&&Math.abs(g+m)<.1&&Math.abs(l+f+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const x=(l+1)/2,y=(f+1)/2,T=(p+1)/2,S=(h+u)/4,P=(d+v)/4,D=(g+m)/4;return x>y&&x>T?x<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(x),i=S/n,r=P/n):y>T?y<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(y),n=S/i,r=D/i):T<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(T),n=P/r,i=D/r),this.set(n,i,r,e),this}let M=Math.sqrt((m-g)*(m-g)+(d-v)*(d-v)+(u-h)*(u-h));return Math.abs(M)<.001&&(M=1),this.x=(m-g)/M,this.y=(d-v)/M,this.z=(u-h)/M,this.w=Math.acos((l+f+p-1)/2),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class hu extends Ei{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new me(0,0,t,e),this.scissorTest=!1,this.viewport=new me(0,0,t,e);const i={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ce,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);const r=new Pe(i,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];const a=n.count;for(let o=0;o<a;o++)this.textures[o]=r.clone(),this.textures[o].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=t,this.textures[i].image.height=e,this.textures[i].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,i=t.textures.length;n<i;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new cc(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ei extends hu{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class lc extends Pe{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=He,this.minFilter=He,this.wrapR=xe,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}}class uu extends Pe{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=He,this.minFilter=He,this.wrapR=xe,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Ri{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let c=n[i+0],l=n[i+1],h=n[i+2],d=n[i+3];const u=r[a+0],f=r[a+1],g=r[a+2],v=r[a+3];if(o===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d;return}if(o===1){t[e+0]=u,t[e+1]=f,t[e+2]=g,t[e+3]=v;return}if(d!==v||c!==u||l!==f||h!==g){let m=1-o;const p=c*u+l*f+h*g+d*v,M=p>=0?1:-1,x=1-p*p;if(x>Number.EPSILON){const T=Math.sqrt(x),S=Math.atan2(T,p*M);m=Math.sin(m*S)/T,o=Math.sin(o*S)/T}const y=o*M;if(c=c*m+u*y,l=l*m+f*y,h=h*m+g*y,d=d*m+v*y,m===1-o){const T=1/Math.sqrt(c*c+l*l+h*h+d*d);c*=T,l*=T,h*=T,d*=T}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,i,r,a){const o=n[i],c=n[i+1],l=n[i+2],h=n[i+3],d=r[a],u=r[a+1],f=r[a+2],g=r[a+3];return t[e]=o*g+h*d+c*f-l*u,t[e+1]=c*g+h*u+l*d-o*f,t[e+2]=l*g+h*f+o*u-c*d,t[e+3]=h*g-o*d-c*u-l*f,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(i/2),d=o(r/2),u=c(n/2),f=c(i/2),g=c(r/2);switch(a){case"XYZ":this._x=u*h*d+l*f*g,this._y=l*f*d-u*h*g,this._z=l*h*g+u*f*d,this._w=l*h*d-u*f*g;break;case"YXZ":this._x=u*h*d+l*f*g,this._y=l*f*d-u*h*g,this._z=l*h*g-u*f*d,this._w=l*h*d+u*f*g;break;case"ZXY":this._x=u*h*d-l*f*g,this._y=l*f*d+u*h*g,this._z=l*h*g+u*f*d,this._w=l*h*d-u*f*g;break;case"ZYX":this._x=u*h*d-l*f*g,this._y=l*f*d+u*h*g,this._z=l*h*g-u*f*d,this._w=l*h*d+u*f*g;break;case"YZX":this._x=u*h*d+l*f*g,this._y=l*f*d+u*h*g,this._z=l*h*g-u*f*d,this._w=l*h*d-u*f*g;break;case"XZY":this._x=u*h*d-l*f*g,this._y=l*f*d-u*h*g,this._z=l*h*g+u*f*d,this._w=l*h*d+u*f*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],h=e[6],d=e[10],u=n+o+d;if(u>0){const f=.5/Math.sqrt(u+1);this._w=.25/f,this._x=(h-c)*f,this._y=(r-l)*f,this._z=(a-i)*f}else if(n>o&&n>d){const f=2*Math.sqrt(1+n-o-d);this._w=(h-c)/f,this._x=.25*f,this._y=(i+a)/f,this._z=(r+l)/f}else if(o>d){const f=2*Math.sqrt(1+o-n-d);this._w=(r-l)/f,this._x=(i+a)/f,this._y=.25*f,this._z=(c+h)/f}else{const f=2*Math.sqrt(1+d-n-o);this._w=(a-i)/f,this._x=(r+l)/f,this._y=(c+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(_e(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+a*o+i*l-r*c,this._y=i*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-i*o,this._w=a*h-n*o-i*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,i=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+i*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=i,this._z=r,this;const c=1-o*o;if(c<=Number.EPSILON){const f=1-e;return this._w=f*a+e*this._w,this._x=f*n+e*this._x,this._y=f*i+e*this._y,this._z=f*r+e*this._z,this.normalize(),this}const l=Math.sqrt(c),h=Math.atan2(l,o),d=Math.sin((1-e)*h)/l,u=Math.sin(e*h)/l;return this._w=a*d+this._w*u,this._x=n*d+this._x*u,this._y=i*d+this._y*u,this._z=r*d+this._z*u,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class L{constructor(t=0,e=0,n=0){L.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(hc.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(hc.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*i-o*n),h=2*(o*e-r*i),d=2*(r*n-a*e);return this.x=e+c*l+a*d-o*h,this.y=n+c*h+o*l-r*d,this.z=i+c*d+r*h-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=i*c-r*o,this.y=r*a-n*c,this.z=n*o-i*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Aa.copy(this).projectOnVector(t),this.sub(Aa)}reflect(t){return this.sub(Aa.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(_e(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Aa=new L,hc=new Ri;class Un{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Qe.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Qe.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=Qe.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,Qe):Qe.fromBufferAttribute(r,a),Qe.applyMatrix4(t.matrixWorld),this.expandByPoint(Qe);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),zs.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),zs.copy(n.boundingBox)),zs.applyMatrix4(t.matrixWorld),this.union(zs)}const i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Qe),Qe.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(rs),Vs.subVectors(this.max,rs),Pi.subVectors(t.a,rs),Di.subVectors(t.b,rs),Ii.subVectors(t.c,rs),Bn.subVectors(Di,Pi),On.subVectors(Ii,Di),ni.subVectors(Pi,Ii);let e=[0,-Bn.z,Bn.y,0,-On.z,On.y,0,-ni.z,ni.y,Bn.z,0,-Bn.x,On.z,0,-On.x,ni.z,0,-ni.x,-Bn.y,Bn.x,0,-On.y,On.x,0,-ni.y,ni.x,0];return!Ca(e,Pi,Di,Ii,Vs)||(e=[1,0,0,0,1,0,0,0,1],!Ca(e,Pi,Di,Ii,Vs))?!1:(ks.crossVectors(Bn,On),e=[ks.x,ks.y,ks.z],Ca(e,Pi,Di,Ii,Vs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Qe).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Qe).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Tn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Tn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Tn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Tn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Tn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Tn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Tn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Tn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Tn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const Tn=[new L,new L,new L,new L,new L,new L,new L,new L],Qe=new L,zs=new Un,Pi=new L,Di=new L,Ii=new L,Bn=new L,On=new L,ni=new L,rs=new L,Vs=new L,ks=new L,ii=new L;function Ca(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){ii.fromArray(s,r);const o=i.x*Math.abs(ii.x)+i.y*Math.abs(ii.y)+i.z*Math.abs(ii.z),c=t.dot(ii),l=e.dot(ii),h=n.dot(ii);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}const du=new Un,as=new L,Ra=new L;class os{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):du.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;as.subVectors(t,this.center);const e=as.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector(as,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ra.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(as.copy(t.center).add(Ra)),this.expandByPoint(as.copy(t.center).sub(Ra))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const bn=new L,Pa=new L,Gs=new L,zn=new L,Da=new L,Hs=new L,Ia=new L;class uc{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,bn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=bn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(bn.copy(this.origin).addScaledVector(this.direction,e),bn.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){Pa.copy(t).add(e).multiplyScalar(.5),Gs.copy(e).sub(t).normalize(),zn.copy(this.origin).sub(Pa);const r=t.distanceTo(e)*.5,a=-this.direction.dot(Gs),o=zn.dot(this.direction),c=-zn.dot(Gs),l=zn.lengthSq(),h=Math.abs(1-a*a);let d,u,f,g;if(h>0)if(d=a*c-o,u=a*o-c,g=r*h,d>=0)if(u>=-g)if(u<=g){const v=1/h;d*=v,u*=v,f=d*(d+a*u+2*o)+u*(a*d+u+2*c)+l}else u=r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*c)+l;else u=-r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*c)+l;else u<=-g?(d=Math.max(0,-(-a*r+o)),u=d>0?-r:Math.min(Math.max(-r,-c),r),f=-d*d+u*(u+2*c)+l):u<=g?(d=0,u=Math.min(Math.max(-r,-c),r),f=u*(u+2*c)+l):(d=Math.max(0,-(a*r+o)),u=d>0?r:Math.min(Math.max(-r,-c),r),f=-d*d+u*(u+2*c)+l);else u=a>0?-r:r,d=Math.max(0,-(a*u+o)),f=-d*d+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,d),i&&i.copy(Pa).addScaledVector(Gs,u),f}intersectSphere(t,e){bn.subVectors(t.center,this.origin);const n=bn.dot(this.direction),i=bn.dot(bn)-n*n,r=t.radius*t.radius;if(i>r)return null;const a=Math.sqrt(r-i),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,c;const l=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,i=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,i=(t.min.x-u.x)*l),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),d>=0?(o=(t.min.z-u.z)*d,c=(t.max.z-u.z)*d):(o=(t.max.z-u.z)*d,c=(t.min.z-u.z)*d),n>c||o>i)||((o>n||n!==n)&&(n=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,bn)!==null}intersectTriangle(t,e,n,i,r){Da.subVectors(e,t),Hs.subVectors(n,t),Ia.crossVectors(Da,Hs);let a=this.direction.dot(Ia),o;if(a>0){if(i)return null;o=1}else if(a<0)o=-1,a=-a;else return null;zn.subVectors(this.origin,t);const c=o*this.direction.dot(Hs.crossVectors(zn,Hs));if(c<0)return null;const l=o*this.direction.dot(Da.cross(zn));if(l<0||c+l>a)return null;const h=-o*zn.dot(Ia);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class se{constructor(t,e,n,i,r,a,o,c,l,h,d,u,f,g,v,m){se.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,c,l,h,d,u,f,g,v,m)}set(t,e,n,i,r,a,o,c,l,h,d,u,f,g,v,m){const p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=i,p[1]=r,p[5]=a,p[9]=o,p[13]=c,p[2]=l,p[6]=h,p[10]=d,p[14]=u,p[3]=f,p[7]=g,p[11]=v,p[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new se().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,i=1/Li.setFromMatrixColumn(t,0).length(),r=1/Li.setFromMatrixColumn(t,1).length(),a=1/Li.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){const u=a*h,f=a*d,g=o*h,v=o*d;e[0]=c*h,e[4]=-c*d,e[8]=l,e[1]=f+g*l,e[5]=u-v*l,e[9]=-o*c,e[2]=v-u*l,e[6]=g+f*l,e[10]=a*c}else if(t.order==="YXZ"){const u=c*h,f=c*d,g=l*h,v=l*d;e[0]=u+v*o,e[4]=g*o-f,e[8]=a*l,e[1]=a*d,e[5]=a*h,e[9]=-o,e[2]=f*o-g,e[6]=v+u*o,e[10]=a*c}else if(t.order==="ZXY"){const u=c*h,f=c*d,g=l*h,v=l*d;e[0]=u-v*o,e[4]=-a*d,e[8]=g+f*o,e[1]=f+g*o,e[5]=a*h,e[9]=v-u*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){const u=a*h,f=a*d,g=o*h,v=o*d;e[0]=c*h,e[4]=g*l-f,e[8]=u*l+v,e[1]=c*d,e[5]=v*l+u,e[9]=f*l-g,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){const u=a*c,f=a*l,g=o*c,v=o*l;e[0]=c*h,e[4]=v-u*d,e[8]=g*d+f,e[1]=d,e[5]=a*h,e[9]=-o*h,e[2]=-l*h,e[6]=f*d+g,e[10]=u-v*d}else if(t.order==="XZY"){const u=a*c,f=a*l,g=o*c,v=o*l;e[0]=c*h,e[4]=-d,e[8]=l*h,e[1]=u*d+v,e[5]=a*h,e[9]=f*d-g,e[2]=g*d-f,e[6]=o*h,e[10]=v*d+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(fu,t,pu)}lookAt(t,e,n){const i=this.elements;return Xe.subVectors(t,e),Xe.lengthSq()===0&&(Xe.z=1),Xe.normalize(),Vn.crossVectors(n,Xe),Vn.lengthSq()===0&&(Math.abs(n.z)===1?Xe.x+=1e-4:Xe.z+=1e-4,Xe.normalize(),Vn.crossVectors(n,Xe)),Vn.normalize(),Ws.crossVectors(Xe,Vn),i[0]=Vn.x,i[4]=Ws.x,i[8]=Xe.x,i[1]=Vn.y,i[5]=Ws.y,i[9]=Xe.y,i[2]=Vn.z,i[6]=Ws.z,i[10]=Xe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],d=n[5],u=n[9],f=n[13],g=n[2],v=n[6],m=n[10],p=n[14],M=n[3],x=n[7],y=n[11],T=n[15],S=i[0],P=i[4],D=i[8],b=i[12],_=i[1],A=i[5],B=i[9],N=i[13],V=i[2],q=i[6],W=i[10],Z=i[14],Y=i[3],ct=i[7],ft=i[11],F=i[15];return r[0]=a*S+o*_+c*V+l*Y,r[4]=a*P+o*A+c*q+l*ct,r[8]=a*D+o*B+c*W+l*ft,r[12]=a*b+o*N+c*Z+l*F,r[1]=h*S+d*_+u*V+f*Y,r[5]=h*P+d*A+u*q+f*ct,r[9]=h*D+d*B+u*W+f*ft,r[13]=h*b+d*N+u*Z+f*F,r[2]=g*S+v*_+m*V+p*Y,r[6]=g*P+v*A+m*q+p*ct,r[10]=g*D+v*B+m*W+p*ft,r[14]=g*b+v*N+m*Z+p*F,r[3]=M*S+x*_+y*V+T*Y,r[7]=M*P+x*A+y*q+T*ct,r[11]=M*D+x*B+y*W+T*ft,r[15]=M*b+x*N+y*Z+T*F,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],h=t[2],d=t[6],u=t[10],f=t[14],g=t[3],v=t[7],m=t[11],p=t[15];return g*(+r*c*d-i*l*d-r*o*u+n*l*u+i*o*f-n*c*f)+v*(+e*c*f-e*l*u+r*a*u-i*a*f+i*l*h-r*c*h)+m*(+e*l*d-e*o*f-r*a*d+n*a*f+r*o*h-n*l*h)+p*(-i*o*h-e*c*d+e*o*u+i*a*d-n*a*u+n*c*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],d=t[9],u=t[10],f=t[11],g=t[12],v=t[13],m=t[14],p=t[15],M=d*m*l-v*u*l+v*c*f-o*m*f-d*c*p+o*u*p,x=g*u*l-h*m*l-g*c*f+a*m*f+h*c*p-a*u*p,y=h*v*l-g*d*l+g*o*f-a*v*f-h*o*p+a*d*p,T=g*d*c-h*v*c-g*o*u+a*v*u+h*o*m-a*d*m,S=e*M+n*x+i*y+r*T;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const P=1/S;return t[0]=M*P,t[1]=(v*u*r-d*m*r-v*i*f+n*m*f+d*i*p-n*u*p)*P,t[2]=(o*m*r-v*c*r+v*i*l-n*m*l-o*i*p+n*c*p)*P,t[3]=(d*c*r-o*u*r-d*i*l+n*u*l+o*i*f-n*c*f)*P,t[4]=x*P,t[5]=(h*m*r-g*u*r+g*i*f-e*m*f-h*i*p+e*u*p)*P,t[6]=(g*c*r-a*m*r-g*i*l+e*m*l+a*i*p-e*c*p)*P,t[7]=(a*u*r-h*c*r+h*i*l-e*u*l-a*i*f+e*c*f)*P,t[8]=y*P,t[9]=(g*d*r-h*v*r-g*n*f+e*v*f+h*n*p-e*d*p)*P,t[10]=(a*v*r-g*o*r+g*n*l-e*v*l-a*n*p+e*o*p)*P,t[11]=(h*o*r-a*d*r-h*n*l+e*d*l+a*n*f-e*o*f)*P,t[12]=T*P,t[13]=(h*v*i-g*d*i+g*n*u-e*v*u-h*n*m+e*d*m)*P,t[14]=(g*o*i-a*v*i-g*n*c+e*v*c+a*n*m-e*o*m)*P,t[15]=(a*d*i-h*o*i+h*n*c-e*d*c-a*n*u+e*o*u)*P,this}scale(t){const e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,c=t.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-i*c,l*c+i*o,0,l*o+i*c,h*o+n,h*c-i*a,0,l*c-i*o,h*c+i*a,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){const i=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,h=a+a,d=o+o,u=r*l,f=r*h,g=r*d,v=a*h,m=a*d,p=o*d,M=c*l,x=c*h,y=c*d,T=n.x,S=n.y,P=n.z;return i[0]=(1-(v+p))*T,i[1]=(f+y)*T,i[2]=(g-x)*T,i[3]=0,i[4]=(f-y)*S,i[5]=(1-(u+p))*S,i[6]=(m+M)*S,i[7]=0,i[8]=(g+x)*P,i[9]=(m-M)*P,i[10]=(1-(u+v))*P,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){const i=this.elements;let r=Li.set(i[0],i[1],i[2]).length();const a=Li.set(i[4],i[5],i[6]).length(),o=Li.set(i[8],i[9],i[10]).length();this.determinant()<0&&(r=-r),t.x=i[12],t.y=i[13],t.z=i[14],tn.copy(this);const l=1/r,h=1/a,d=1/o;return tn.elements[0]*=l,tn.elements[1]*=l,tn.elements[2]*=l,tn.elements[4]*=h,tn.elements[5]*=h,tn.elements[6]*=h,tn.elements[8]*=d,tn.elements[9]*=d,tn.elements[10]*=d,e.setFromRotationMatrix(tn),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,i,r,a,o=_n){const c=this.elements,l=2*r/(e-t),h=2*r/(n-i),d=(e+t)/(e-t),u=(n+i)/(n-i);let f,g;if(o===_n)f=-(a+r)/(a-r),g=-2*a*r/(a-r);else if(o===Bs)f=-a/(a-r),g=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=h,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=_n){const c=this.elements,l=1/(e-t),h=1/(n-i),d=1/(a-r),u=(e+t)*l,f=(n+i)*h;let g,v;if(o===_n)g=(a+r)*d,v=-2*d;else if(o===Bs)g=r*d,v=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-u,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-f,c[2]=0,c[6]=0,c[10]=v,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const Li=new L,tn=new se,fu=new L(0,0,0),pu=new L(1,1,1),Vn=new L,Ws=new L,Xe=new L,dc=new se,fc=new Ri;class ge{constructor(t=0,e=0,n=0,i=ge.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const i=t.elements,r=i[0],a=i[4],o=i[8],c=i[1],l=i[5],h=i[9],d=i[2],u=i[6],f=i[10];switch(e){case"XYZ":this._y=Math.asin(_e(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-_e(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(_e(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-d,f),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-_e(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(u,f),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(_e(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,f));break;case"XZY":this._z=Math.asin(-_e(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return dc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(dc,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return fc.setFromEuler(this),this.setFromQuaternion(fc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ge.DEFAULT_ORDER="XYZ";class La{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let mu=0;const pc=new L,Fi=new Ri,En=new se,Xs=new L,cs=new L,gu=new L,vu=new Ri,mc=new L(1,0,0),gc=new L(0,1,0),vc=new L(0,0,1),yc={type:"added"},yu={type:"removed"},Ni={type:"childadded",child:null},Fa={type:"childremoved",child:null};class Ee extends Ei{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mu++}),this.uuid=ti(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Ee.DEFAULT_UP.clone();const t=new L,e=new ge,n=new Ri,i=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new se},normalMatrix:{value:new qt}}),this.matrix=new se,this.matrixWorld=new se,this.matrixAutoUpdate=Ee.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=Ee.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new La,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Fi.setFromAxisAngle(t,e),this.quaternion.multiply(Fi),this}rotateOnWorldAxis(t,e){return Fi.setFromAxisAngle(t,e),this.quaternion.premultiply(Fi),this}rotateX(t){return this.rotateOnAxis(mc,t)}rotateY(t){return this.rotateOnAxis(gc,t)}rotateZ(t){return this.rotateOnAxis(vc,t)}translateOnAxis(t,e){return pc.copy(t).applyQuaternion(this.quaternion),this.position.add(pc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(mc,t)}translateY(t){return this.translateOnAxis(gc,t)}translateZ(t){return this.translateOnAxis(vc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(En.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Xs.copy(t):Xs.set(t,e,n);const i=this.parent;this.updateWorldMatrix(!0,!1),cs.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?En.lookAt(cs,Xs,this.up):En.lookAt(Xs,cs,this.up),this.quaternion.setFromRotationMatrix(En),i&&(En.extractRotation(i.matrixWorld),Fi.setFromRotationMatrix(En),this.quaternion.premultiply(Fi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(yc),Ni.child=t,this.dispatchEvent(Ni),Ni.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(yu),Fa.child=t,this.dispatchEvent(Fa),Fa.child=null),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),En.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),En.multiply(t.parent.matrixWorld)),t.applyMatrix4(En),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(yc),Ni.child=t,this.dispatchEvent(Ni),Ni.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cs,t,gu),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(cs,vu,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){const i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].updateWorldMatrix(!1,!0)}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const i={};i.uuid=this.uuid,i.type=this.type,this.name!==""&&(i.name=this.name),this.castShadow===!0&&(i.castShadow=!0),this.receiveShadow===!0&&(i.receiveShadow=!0),this.visible===!1&&(i.visible=!1),this.frustumCulled===!1&&(i.frustumCulled=!1),this.renderOrder!==0&&(i.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(i.matrixAutoUpdate=!1),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.visibility=this._visibility,i.active=this._active,i.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.geometryCount=this._geometryCount,i.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere={center:i.boundingSphere.center.toArray(),radius:i.boundingSphere.radius}),this.boundingBox!==null&&(i.boundingBox={min:i.boundingBox.min.toArray(),max:i.boundingBox.max.toArray()}));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){const d=c[l];r(t.shapes,d)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){const c=this.animations[o];i.animations.push(r(t.animations,c))}}if(e){const o=a(t.geometries),c=a(t.materials),l=a(t.textures),h=a(t.images),d=a(t.shapes),u=a(t.skeletons),f=a(t.animations),g=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),u.length>0&&(n.skeletons=u),f.length>0&&(n.animations=f),g.length>0&&(n.nodes=g)}return n.object=i,n;function a(o){const c=[];for(const l in o){const h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const i=t.children[n];this.add(i.clone())}return this}}Ee.DEFAULT_UP=new L(0,1,0),Ee.DEFAULT_MATRIX_AUTO_UPDATE=!0,Ee.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const en=new L,wn=new L,Na=new L,An=new L,Ui=new L,Bi=new L,Mc=new L,Ua=new L,Ba=new L,Oa=new L,za=new me,Va=new me,ka=new me;class nn{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),en.subVectors(t,e),i.cross(en);const r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){en.subVectors(i,e),wn.subVectors(n,e),Na.subVectors(t,e);const a=en.dot(en),o=en.dot(wn),c=en.dot(Na),l=wn.dot(wn),h=wn.dot(Na),d=a*l-o*o;if(d===0)return r.set(0,0,0),null;const u=1/d,f=(l*c-o*h)*u,g=(a*h-o*c)*u;return r.set(1-f-g,g,f)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,An)===null?!1:An.x>=0&&An.y>=0&&An.x+An.y<=1}static getInterpolation(t,e,n,i,r,a,o,c){return this.getBarycoord(t,e,n,i,An)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,An.x),c.addScaledVector(a,An.y),c.addScaledVector(o,An.z),c)}static getInterpolatedAttribute(t,e,n,i,r,a){return za.setScalar(0),Va.setScalar(0),ka.setScalar(0),za.fromBufferAttribute(t,e),Va.fromBufferAttribute(t,n),ka.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(za,r.x),a.addScaledVector(Va,r.y),a.addScaledVector(ka,r.z),a}static isFrontFacing(t,e,n,i){return en.subVectors(n,e),wn.subVectors(t,e),en.cross(wn).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return en.subVectors(this.c,this.b),wn.subVectors(this.a,this.b),en.cross(wn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return nn.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return nn.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return nn.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return nn.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return nn.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,i=this.b,r=this.c;let a,o;Ui.subVectors(i,n),Bi.subVectors(r,n),Ua.subVectors(t,n);const c=Ui.dot(Ua),l=Bi.dot(Ua);if(c<=0&&l<=0)return e.copy(n);Ba.subVectors(t,i);const h=Ui.dot(Ba),d=Bi.dot(Ba);if(h>=0&&d<=h)return e.copy(i);const u=c*d-h*l;if(u<=0&&c>=0&&h<=0)return a=c/(c-h),e.copy(n).addScaledVector(Ui,a);Oa.subVectors(t,r);const f=Ui.dot(Oa),g=Bi.dot(Oa);if(g>=0&&f<=g)return e.copy(r);const v=f*l-c*g;if(v<=0&&l>=0&&g<=0)return o=l/(l-g),e.copy(n).addScaledVector(Bi,o);const m=h*g-f*d;if(m<=0&&d-h>=0&&f-g>=0)return Mc.subVectors(r,i),o=(d-h)/(d-h+(f-g)),e.copy(i).addScaledVector(Mc,o);const p=1/(m+v+u);return a=v*p,o=u*p,e.copy(n).addScaledVector(Ui,a).addScaledVector(Bi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const xc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},kn={h:0,s:0,l:0},qs={h:0,s:0,l:0};function Ga(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}class Dt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=le){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Jt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,i=Jt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Jt.toWorkingColorSpace(this,i),this}setHSL(t,e,n,i=Jt.workingColorSpace){if(t=ba(t,1),e=_e(e,0,1),n=_e(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Ga(a,r,t+1/3),this.g=Ga(a,r,t),this.b=Ga(a,r,t-1/3)}return Jt.toWorkingColorSpace(this,i),this}setStyle(t,e=le){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=le){const n=xc[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Sn(t.r),this.g=Sn(t.g),this.b=Sn(t.b),this}copyLinearToSRGB(t){return this.r=Ai(t.r),this.g=Ai(t.g),this.b=Ai(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=le){return Jt.fromWorkingColorSpace(De.copy(this),t),Math.round(_e(De.r*255,0,255))*65536+Math.round(_e(De.g*255,0,255))*256+Math.round(_e(De.b*255,0,255))}getHexString(t=le){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Jt.workingColorSpace){Jt.fromWorkingColorSpace(De.copy(this),e);const n=De.r,i=De.g,r=De.b,a=Math.max(n,i,r),o=Math.min(n,i,r);let c,l;const h=(o+a)/2;if(o===a)c=0,l=0;else{const d=a-o;switch(l=h<=.5?d/(a+o):d/(2-a-o),a){case n:c=(i-r)/d+(i<r?6:0);break;case i:c=(r-n)/d+2;break;case r:c=(n-i)/d+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Jt.workingColorSpace){return Jt.fromWorkingColorSpace(De.copy(this),e),t.r=De.r,t.g=De.g,t.b=De.b,t}getStyle(t=le){Jt.fromWorkingColorSpace(De.copy(this),t);const e=De.r,n=De.g,i=De.b;return t!==le?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(kn),this.setHSL(kn.h+t,kn.s+e,kn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(kn),t.getHSL(qs);const n=is(kn.h,qs.h,e),i=is(kn.s,qs.s,e),r=is(kn.l,qs.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const De=new Dt;Dt.NAMES=xc;let Mu=0;class ls extends Ei{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Mu++}),this.uuid=ti(),this.name="",this.blending=gi,this.side=In,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ir,this.blendDst=Lr,this.blendEquation=Kn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Dt(0,0,0),this.blendAlpha=0,this.depthFunc=vi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=jo,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=bi,this.stencilZFail=bi,this.stencilZPass=bi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const i=this[e];if(i===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==gi&&(n.blending=this.blending),this.side!==In&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ir&&(n.blendSrc=this.blendSrc),this.blendDst!==Lr&&(n.blendDst=this.blendDst),this.blendEquation!==Kn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==vi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==jo&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==bi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==bi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==bi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){const a=[];for(const o in r){const c=r[o];delete c.metadata,a.push(c)}return a}if(e){const r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}}class si extends ls{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new Dt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ge,this.combine=Bo,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ve=new L,Ys=new Tt;class re{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ko,this.updateRanges=[],this.gpuType=ln,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Ys.fromBufferAttribute(this,e),Ys.applyMatrix3(t),this.setXY(e,Ys.x,Ys.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.applyMatrix3(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.applyMatrix4(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.applyNormalMatrix(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ve.fromBufferAttribute(this,e),ve.transformDirection(t),this.setXYZ(e,ve.x,ve.y,ve.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=wi(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ne(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=wi(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ne(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=wi(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ne(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=wi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ne(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=wi(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ne(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ne(e,this.array),n=Ne(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=Ne(e,this.array),n=Ne(n,this.array),i=Ne(i,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=Ne(e,this.array),n=Ne(n,this.array),i=Ne(i,this.array),r=Ne(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ko&&(t.usage=this.usage),t}}class _c extends re{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class Sc extends re{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class we extends re{constructor(t,e,n){super(new Float32Array(t),e,n)}}let xu=0;const Ze=new se,Ha=new Ee,Oi=new L,qe=new Un,hs=new Un,Ae=new L;class Ue extends Ei{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:xu++}),this.uuid=ti(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(ec(t)?Sc:_c)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new qt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ze.makeRotationFromQuaternion(t),this.applyMatrix4(Ze),this}rotateX(t){return Ze.makeRotationX(t),this.applyMatrix4(Ze),this}rotateY(t){return Ze.makeRotationY(t),this.applyMatrix4(Ze),this}rotateZ(t){return Ze.makeRotationZ(t),this.applyMatrix4(Ze),this}translate(t,e,n){return Ze.makeTranslation(t,e,n),this.applyMatrix4(Ze),this}scale(t,e,n){return Ze.makeScale(t,e,n),this.applyMatrix4(Ze),this}lookAt(t){return Ha.lookAt(t),Ha.updateMatrix(),this.applyMatrix4(Ha.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Oi).negate(),this.translate(Oi.x,Oi.y,Oi.z),this}setFromPoints(t){const e=this.getAttribute("position");if(e===void 0){const n=[];for(let i=0,r=t.length;i<r;i++){const a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new we(n,3))}else{for(let n=0,i=e.count;n<i;n++){const r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Un);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){const r=e[n];qe.setFromBufferAttribute(r),this.morphTargetsRelative?(Ae.addVectors(this.boundingBox.min,qe.min),this.boundingBox.expandByPoint(Ae),Ae.addVectors(this.boundingBox.max,qe.max),this.boundingBox.expandByPoint(Ae)):(this.boundingBox.expandByPoint(qe.min),this.boundingBox.expandByPoint(qe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new os);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){const n=this.boundingSphere.center;if(qe.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];hs.setFromBufferAttribute(o),this.morphTargetsRelative?(Ae.addVectors(qe.min,hs.min),qe.expandByPoint(Ae),Ae.addVectors(qe.max,hs.max),qe.expandByPoint(Ae)):(qe.expandByPoint(hs.min),qe.expandByPoint(hs.max))}qe.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)Ae.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(Ae));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)Ae.fromBufferAttribute(o,l),c&&(Oi.fromBufferAttribute(t,l),Ae.add(Oi)),i=Math.max(i,n.distanceToSquared(Ae))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=e.position,i=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new re(new Float32Array(4*n.count),4));const a=this.getAttribute("tangent"),o=[],c=[];for(let D=0;D<n.count;D++)o[D]=new L,c[D]=new L;const l=new L,h=new L,d=new L,u=new Tt,f=new Tt,g=new Tt,v=new L,m=new L;function p(D,b,_){l.fromBufferAttribute(n,D),h.fromBufferAttribute(n,b),d.fromBufferAttribute(n,_),u.fromBufferAttribute(r,D),f.fromBufferAttribute(r,b),g.fromBufferAttribute(r,_),h.sub(l),d.sub(l),f.sub(u),g.sub(u);const A=1/(f.x*g.y-g.x*f.y);isFinite(A)&&(v.copy(h).multiplyScalar(g.y).addScaledVector(d,-f.y).multiplyScalar(A),m.copy(d).multiplyScalar(f.x).addScaledVector(h,-g.x).multiplyScalar(A),o[D].add(v),o[b].add(v),o[_].add(v),c[D].add(m),c[b].add(m),c[_].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:t.count}]);for(let D=0,b=M.length;D<b;++D){const _=M[D],A=_.start,B=_.count;for(let N=A,V=A+B;N<V;N+=3)p(t.getX(N+0),t.getX(N+1),t.getX(N+2))}const x=new L,y=new L,T=new L,S=new L;function P(D){T.fromBufferAttribute(i,D),S.copy(T);const b=o[D];x.copy(b),x.sub(T.multiplyScalar(T.dot(b))).normalize(),y.crossVectors(S,b);const A=y.dot(c[D])<0?-1:1;a.setXYZW(D,x.x,x.y,x.z,A)}for(let D=0,b=M.length;D<b;++D){const _=M[D],A=_.start,B=_.count;for(let N=A,V=A+B;N<V;N+=3)P(t.getX(N+0)),P(t.getX(N+1)),P(t.getX(N+2))}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new re(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,f=n.count;u<f;u++)n.setXYZ(u,0,0,0);const i=new L,r=new L,a=new L,o=new L,c=new L,l=new L,h=new L,d=new L;if(t)for(let u=0,f=t.count;u<f;u+=3){const g=t.getX(u+0),v=t.getX(u+1),m=t.getX(u+2);i.fromBufferAttribute(e,g),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,m),h.subVectors(a,r),d.subVectors(i,r),h.cross(d),o.fromBufferAttribute(n,g),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,m),o.add(h),c.add(h),l.add(h),n.setXYZ(g,o.x,o.y,o.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,f=e.count;u<f;u+=3)i.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),d.subVectors(i,r),h.cross(d),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ae.fromBufferAttribute(t,e),Ae.normalize(),t.setXYZ(e,Ae.x,Ae.y,Ae.z)}toNonIndexed(){function t(o,c){const l=o.array,h=o.itemSize,d=o.normalized,u=new l.constructor(c.length*h);let f=0,g=0;for(let v=0,m=c.length;v<m;v++){o.isInterleavedBufferAttribute?f=c[v]*o.data.stride+o.offset:f=c[v]*h;for(let p=0;p<h;p++)u[g++]=l[f++]}return new re(u,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ue,n=this.index.array,i=this.attributes;for(const o in i){const c=i[o],l=t(c,n);e.setAttribute(o,l)}const r=this.morphAttributes;for(const o in r){const c=[],l=r[o];for(let h=0,d=l.length;h<d;h++){const u=l[h],f=t(u,n);c.push(f)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,c=a.length;o<c;o++){const l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const c=this.parameters;for(const l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const c in n){const l=n[c];t.data.attributes[c]=l.toJSON(t.data)}const i={};let r=!1;for(const c in this.morphAttributes){const l=this.morphAttributes[c],h=[];for(let d=0,u=l.length;d<u;d++){const f=l[d];h.push(f.toJSON(t.data))}h.length>0&&(i[c]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const i=t.attributes;for(const l in i){const h=i[l];this.setAttribute(l,h.clone(e))}const r=t.morphAttributes;for(const l in r){const h=[],d=r[l];for(let u=0,f=d.length;u<f;u++)h.push(d[u].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let l=0,h=a.length;l<h;l++){const d=a[l];this.addGroup(d.start,d.count,d.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Tc=new se,ri=new uc,Zs=new os,bc=new L,$s=new L,js=new L,Js=new L,Wa=new L,Ks=new L,Ec=new L,Qs=new L;class ae extends Ee{constructor(t=new Ue,e=new si){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){const o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(i,t);const o=this.morphTargetInfluences;if(r&&o){Ks.set(0,0,0);for(let c=0,l=r.length;c<l;c++){const h=o[c],d=r[c];h!==0&&(Wa.fromBufferAttribute(d,t),a?Ks.addScaledVector(Wa,h):Ks.addScaledVector(Wa.sub(e),h))}e.add(Ks)}return e}raycast(t,e){const n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Zs.copy(n.boundingSphere),Zs.applyMatrix4(r),ri.copy(t.ray).recast(t.near),!(Zs.containsPoint(ri.origin)===!1&&(ri.intersectSphere(Zs,bc)===null||ri.origin.distanceToSquared(bc)>(t.far-t.near)**2))&&(Tc.copy(r).invert(),ri.copy(t.ray).applyMatrix4(Tc),!(n.boundingBox!==null&&ri.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ri)))}_computeIntersections(t,e,n){let i;const r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,u=r.groups,f=r.drawRange;if(o!==null)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const m=u[g],p=a[m.materialIndex],M=Math.max(m.start,f.start),x=Math.min(o.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,T=x;y<T;y+=3){const S=o.getX(y),P=o.getX(y+1),D=o.getX(y+2);i=tr(this,p,t,n,l,h,d,S,P,D),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(o.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const M=o.getX(m),x=o.getX(m+1),y=o.getX(m+2);i=tr(this,a,t,n,l,h,d,M,x,y),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(c!==void 0)if(Array.isArray(a))for(let g=0,v=u.length;g<v;g++){const m=u[g],p=a[m.materialIndex],M=Math.max(m.start,f.start),x=Math.min(c.count,Math.min(m.start+m.count,f.start+f.count));for(let y=M,T=x;y<T;y+=3){const S=y,P=y+1,D=y+2;i=tr(this,p,t,n,l,h,d,S,P,D),i&&(i.faceIndex=Math.floor(y/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{const g=Math.max(0,f.start),v=Math.min(c.count,f.start+f.count);for(let m=g,p=v;m<p;m+=3){const M=m,x=m+1,y=m+2;i=tr(this,a,t,n,l,h,d,M,x,y),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}}function _u(s,t,e,n,i,r,a,o){let c;if(t.side===Oe?c=n.intersectTriangle(a,r,i,!0,o):c=n.intersectTriangle(i,r,a,t.side===In,o),c===null)return null;Qs.copy(o),Qs.applyMatrix4(s.matrixWorld);const l=e.ray.origin.distanceTo(Qs);return l<e.near||l>e.far?null:{distance:l,point:Qs.clone(),object:s}}function tr(s,t,e,n,i,r,a,o,c,l){s.getVertexPosition(o,$s),s.getVertexPosition(c,js),s.getVertexPosition(l,Js);const h=_u(s,t,e,n,$s,js,Js,Ec);if(h){const d=new L;nn.getBarycoord(Ec,$s,js,Js,d),i&&(h.uv=nn.getInterpolatedAttribute(i,o,c,l,d,new Tt)),r&&(h.uv1=nn.getInterpolatedAttribute(r,o,c,l,d,new Tt)),a&&(h.normal=nn.getInterpolatedAttribute(a,o,c,l,d,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:c,c:l,normal:new L,materialIndex:0};nn.getNormal($s,js,Js,u.normal),h.face=u,h.barycoord=d}return h}class us extends Ue{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};const o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);const c=[],l=[],h=[],d=[];let u=0,f=0;g("z","y","x",-1,-1,n,e,t,a,r,0),g("z","y","x",1,-1,n,e,-t,a,r,1),g("x","z","y",1,1,t,n,e,i,a,2),g("x","z","y",1,-1,t,n,-e,i,a,3),g("x","y","z",1,-1,t,e,n,i,r,4),g("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(c),this.setAttribute("position",new we(l,3)),this.setAttribute("normal",new we(h,3)),this.setAttribute("uv",new we(d,2));function g(v,m,p,M,x,y,T,S,P,D,b){const _=y/P,A=T/D,B=y/2,N=T/2,V=S/2,q=P+1,W=D+1;let Z=0,Y=0;const ct=new L;for(let ft=0;ft<W;ft++){const F=ft*A-N;for(let $=0;$<q;$++){const ut=$*_-B;ct[v]=ut*M,ct[m]=F*x,ct[p]=V,l.push(ct.x,ct.y,ct.z),ct[v]=0,ct[m]=0,ct[p]=S>0?1:-1,h.push(ct.x,ct.y,ct.z),d.push($/P),d.push(1-ft/D),Z+=1}}for(let ft=0;ft<D;ft++)for(let F=0;F<P;F++){const $=u+F+q*ft,ut=u+F+q*(ft+1),U=u+(F+1)+q*(ft+1),z=u+(F+1)+q*ft;c.push($,ut,z),c.push(ut,U,z),Y+=6}o.addGroup(f,Y,b),f+=Y,u+=Z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new us(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function zi(s){const t={};for(const e in s){t[e]={};for(const n in s[e]){const i=s[e][n];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone():Array.isArray(i)?t[e][n]=i.slice():t[e][n]=i}}return t}function Be(s){const t={};for(let e=0;e<s.length;e++){const n=zi(s[e]);for(const i in n)t[i]=n[i]}return t}function Su(s){const t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function wc(s){const t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Jt.workingColorSpace}const Tu={clone:zi,merge:Be};var bu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Eu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Gn extends ls{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=bu,this.fragmentShader=Eu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=zi(t.uniforms),this.uniformsGroups=Su(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const i in this.uniforms){const a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Ac extends Ee{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new se,this.projectionMatrix=new se,this.projectionMatrixInverse=new se,this.coordinateSystem=_n}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}const Hn=new L,Cc=new Tt,Rc=new Tt;class $e extends Ac{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=ns*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(es*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ns*2*Math.atan(Math.tan(es*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Hn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Hn.x,Hn.y).multiplyScalar(-t/Hn.z),Hn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Hn.x,Hn.y).multiplyScalar(-t/Hn.z)}getViewSize(t,e){return this.getViewBounds(t,Cc,Rc),e.subVectors(Rc,Cc)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(es*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i;const a=this.view;if(this.view!==null&&this.view.enabled){const c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*i/c,e-=a.offsetY*n/l,i*=a.width/c,n*=a.height/l}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Vi=-90,ki=1;class wu extends Ee{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const i=new $e(Vi,ki,t,e);i.layers=this.layers,this.add(i);const r=new $e(Vi,ki,t,e);r.layers=this.layers,this.add(r);const a=new $e(Vi,ki,t,e);a.layers=this.layers,this.add(a);const o=new $e(Vi,ki,t,e);o.layers=this.layers,this.add(o);const c=new $e(Vi,ki,t,e);c.layers=this.layers,this.add(c);const l=new $e(Vi,ki,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,c]=e;for(const l of e)this.remove(l);if(t===_n)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Bs)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,c,l,h]=this.children,d=t.getRenderTarget(),u=t.getActiveCubeFace(),f=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;const v=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,i),t.render(e,r),t.setRenderTarget(n,1,i),t.render(e,a),t.setRenderTarget(n,2,i),t.render(e,o),t.setRenderTarget(n,3,i),t.render(e,c),t.setRenderTarget(n,4,i),t.render(e,l),n.texture.generateMipmaps=v,t.setRenderTarget(n,5,i),t.render(e,h),t.setRenderTarget(d,u,f),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}}class Pc extends Pe{constructor(t,e,n,i,r,a,o,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:yi,super(t,e,n,i,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Au extends ei{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new Pc(i,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Ce}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new us(5,5,5),r=new Gn({name:"CubemapFromEquirect",uniforms:zi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Oe,blending:Ln});r.uniforms.tEquirect.value=e;const a=new ae(i,r),o=e.minFilter;return e.minFilter===Mn&&(e.minFilter=Ce),new wu(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,i){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}}const Xa=new L,Cu=new L,Ru=new qt;class Wn{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const i=Xa.subVectors(n,e).cross(Cu.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Xa),i=this.normal.dot(n);if(i===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/i;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Ru.getNormalMatrix(t),i=this.coplanarPoint(Xa).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const ai=new os,er=new L;class qa{constructor(t=new Wn,e=new Wn,n=new Wn,i=new Wn,r=new Wn,a=new Wn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=_n){const n=this.planes,i=t.elements,r=i[0],a=i[1],o=i[2],c=i[3],l=i[4],h=i[5],d=i[6],u=i[7],f=i[8],g=i[9],v=i[10],m=i[11],p=i[12],M=i[13],x=i[14],y=i[15];if(n[0].setComponents(c-r,u-l,m-f,y-p).normalize(),n[1].setComponents(c+r,u+l,m+f,y+p).normalize(),n[2].setComponents(c+a,u+h,m+g,y+M).normalize(),n[3].setComponents(c-a,u-h,m-g,y-M).normalize(),n[4].setComponents(c-o,u-d,m-v,y-x).normalize(),e===_n)n[5].setComponents(c+o,u+d,m+v,y+x).normalize();else if(e===Bs)n[5].setComponents(o,d,v,x).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ai.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ai.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ai)}intersectsSprite(t){return ai.center.set(0,0,0),ai.radius=.7071067811865476,ai.applyMatrix4(t.matrixWorld),this.intersectsSphere(ai)}intersectsSphere(t){const e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const i=e[n];if(er.x=i.normal.x>0?t.max.x:t.min.x,er.y=i.normal.y>0?t.max.y:t.min.y,er.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(er)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Dc(){let s=null,t=!1,e=null,n=null;function i(r,a){e(r,a),n=s.requestAnimationFrame(i)}return{start:function(){t!==!0&&e!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Pu(s){const t=new WeakMap;function e(o,c){const l=o.array,h=o.usage,d=l.byteLength,u=s.createBuffer();s.bindBuffer(c,u),s.bufferData(c,l,h),o.onUploadCallback();let f;if(l instanceof Float32Array)f=s.FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(l instanceof Int16Array)f=s.SHORT;else if(l instanceof Uint32Array)f=s.UNSIGNED_INT;else if(l instanceof Int32Array)f=s.INT;else if(l instanceof Int8Array)f=s.BYTE;else if(l instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:f,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:d}}function n(o,c,l){const h=c.array,d=c.updateRanges;if(s.bindBuffer(l,o),d.length===0)s.bufferSubData(l,0,h);else{d.sort((f,g)=>f.start-g.start);let u=0;for(let f=1;f<d.length;f++){const g=d[u],v=d[f];v.start<=g.start+g.count+1?g.count=Math.max(g.count,v.start+v.count-g.start):(++u,d[u]=v)}d.length=u+1;for(let f=0,g=d.length;f<g;f++){const v=d[f];s.bufferSubData(l,v.start*h.BYTES_PER_ELEMENT,h,v.start,v.count)}c.clearUpdateRanges()}c.onUploadCallback()}function i(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);const c=t.get(o);c&&(s.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){const h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}const l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:i,remove:r,update:a}}class Cn extends Ue{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};const r=t/2,a=e/2,o=Math.floor(n),c=Math.floor(i),l=o+1,h=c+1,d=t/o,u=e/c,f=[],g=[],v=[],m=[];for(let p=0;p<h;p++){const M=p*u-a;for(let x=0;x<l;x++){const y=x*d-r;g.push(y,-M,0),v.push(0,0,1),m.push(x/o),m.push(1-p/c)}}for(let p=0;p<c;p++)for(let M=0;M<o;M++){const x=M+l*p,y=M+l*(p+1),T=M+1+l*(p+1),S=M+1+l*p;f.push(x,y,S),f.push(y,T,S)}this.setIndex(f),this.setAttribute("position",new we(g,3)),this.setAttribute("normal",new we(v,3)),this.setAttribute("uv",new we(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Cn(t.width,t.height,t.widthSegments,t.heightSegments)}}var Du=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Iu=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Lu=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Fu=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Nu=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Uu=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Bu=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Ou=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,zu=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,Vu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ku=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Gu=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Hu=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Wu=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Xu=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,qu=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Yu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Zu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,$u=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,ju=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Ju=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Ku=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Qu=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,td=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,ed=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,nd=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,id=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,sd=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,rd=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,ad=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,od="gl_FragColor = linearToOutputTexel( gl_FragColor );",cd=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ld=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,hd=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ud=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,dd=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,fd=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,pd=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,md=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,gd=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,vd=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,yd=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Md=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,xd=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,_d=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Sd=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Td=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,bd=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Ed=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,wd=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Ad=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Cd=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Rd=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Pd=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,Dd=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Id=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Ld=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Fd=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Nd=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ud=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Bd=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Od=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,zd=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,Vd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,kd=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Gd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Hd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Wd=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Xd=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,qd=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,Yd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Zd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,$d=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,jd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Jd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Kd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Qd=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,tf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,ef=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,nf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,sf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,rf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,af=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,of=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,cf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,lf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,hf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,uf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,df=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,ff=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,pf=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,mf=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,gf=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,vf=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,yf=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Mf=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,xf=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,_f=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Sf=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Tf=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,bf=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Ef=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,wf=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Af=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Cf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Rf=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Pf=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Zt={alphahash_fragment:Du,alphahash_pars_fragment:Iu,alphamap_fragment:Lu,alphamap_pars_fragment:Fu,alphatest_fragment:Nu,alphatest_pars_fragment:Uu,aomap_fragment:Bu,aomap_pars_fragment:Ou,batching_pars_vertex:zu,batching_vertex:Vu,begin_vertex:ku,beginnormal_vertex:Gu,bsdfs:Hu,iridescence_fragment:Wu,bumpmap_pars_fragment:Xu,clipping_planes_fragment:qu,clipping_planes_pars_fragment:Yu,clipping_planes_pars_vertex:Zu,clipping_planes_vertex:$u,color_fragment:ju,color_pars_fragment:Ju,color_pars_vertex:Ku,color_vertex:Qu,common:td,cube_uv_reflection_fragment:ed,defaultnormal_vertex:nd,displacementmap_pars_vertex:id,displacementmap_vertex:sd,emissivemap_fragment:rd,emissivemap_pars_fragment:ad,colorspace_fragment:od,colorspace_pars_fragment:cd,envmap_fragment:ld,envmap_common_pars_fragment:hd,envmap_pars_fragment:ud,envmap_pars_vertex:dd,envmap_physical_pars_fragment:Td,envmap_vertex:fd,fog_vertex:pd,fog_pars_vertex:md,fog_fragment:gd,fog_pars_fragment:vd,gradientmap_pars_fragment:yd,lightmap_pars_fragment:Md,lights_lambert_fragment:xd,lights_lambert_pars_fragment:_d,lights_pars_begin:Sd,lights_toon_fragment:bd,lights_toon_pars_fragment:Ed,lights_phong_fragment:wd,lights_phong_pars_fragment:Ad,lights_physical_fragment:Cd,lights_physical_pars_fragment:Rd,lights_fragment_begin:Pd,lights_fragment_maps:Dd,lights_fragment_end:Id,logdepthbuf_fragment:Ld,logdepthbuf_pars_fragment:Fd,logdepthbuf_pars_vertex:Nd,logdepthbuf_vertex:Ud,map_fragment:Bd,map_pars_fragment:Od,map_particle_fragment:zd,map_particle_pars_fragment:Vd,metalnessmap_fragment:kd,metalnessmap_pars_fragment:Gd,morphinstance_vertex:Hd,morphcolor_vertex:Wd,morphnormal_vertex:Xd,morphtarget_pars_vertex:qd,morphtarget_vertex:Yd,normal_fragment_begin:Zd,normal_fragment_maps:$d,normal_pars_fragment:jd,normal_pars_vertex:Jd,normal_vertex:Kd,normalmap_pars_fragment:Qd,clearcoat_normal_fragment_begin:tf,clearcoat_normal_fragment_maps:ef,clearcoat_pars_fragment:nf,iridescence_pars_fragment:sf,opaque_fragment:rf,packing:af,premultiplied_alpha_fragment:of,project_vertex:cf,dithering_fragment:lf,dithering_pars_fragment:hf,roughnessmap_fragment:uf,roughnessmap_pars_fragment:df,shadowmap_pars_fragment:ff,shadowmap_pars_vertex:pf,shadowmap_vertex:mf,shadowmask_pars_fragment:gf,skinbase_vertex:vf,skinning_pars_vertex:yf,skinning_vertex:Mf,skinnormal_vertex:xf,specularmap_fragment:_f,specularmap_pars_fragment:Sf,tonemapping_fragment:Tf,tonemapping_pars_fragment:bf,transmission_fragment:Ef,transmission_pars_fragment:wf,uv_pars_fragment:Af,uv_pars_vertex:Cf,uv_vertex:Rf,worldpos_vertex:Pf,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},At={common:{diffuse:{value:new Dt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new qt}},envmap:{envMap:{value:null},envMapRotation:{value:new qt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new qt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new qt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new qt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new qt},normalScale:{value:new Tt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new qt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new qt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new qt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new qt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Dt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Dt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0},uvTransform:{value:new qt}},sprite:{diffuse:{value:new Dt(16777215)},opacity:{value:1},center:{value:new Tt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new qt},alphaMap:{value:null},alphaMapTransform:{value:new qt},alphaTest:{value:0}}},hn={basic:{uniforms:Be([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.fog]),vertexShader:Zt.meshbasic_vert,fragmentShader:Zt.meshbasic_frag},lambert:{uniforms:Be([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Dt(0)}}]),vertexShader:Zt.meshlambert_vert,fragmentShader:Zt.meshlambert_frag},phong:{uniforms:Be([At.common,At.specularmap,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.fog,At.lights,{emissive:{value:new Dt(0)},specular:{value:new Dt(1118481)},shininess:{value:30}}]),vertexShader:Zt.meshphong_vert,fragmentShader:Zt.meshphong_frag},standard:{uniforms:Be([At.common,At.envmap,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.roughnessmap,At.metalnessmap,At.fog,At.lights,{emissive:{value:new Dt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag},toon:{uniforms:Be([At.common,At.aomap,At.lightmap,At.emissivemap,At.bumpmap,At.normalmap,At.displacementmap,At.gradientmap,At.fog,At.lights,{emissive:{value:new Dt(0)}}]),vertexShader:Zt.meshtoon_vert,fragmentShader:Zt.meshtoon_frag},matcap:{uniforms:Be([At.common,At.bumpmap,At.normalmap,At.displacementmap,At.fog,{matcap:{value:null}}]),vertexShader:Zt.meshmatcap_vert,fragmentShader:Zt.meshmatcap_frag},points:{uniforms:Be([At.points,At.fog]),vertexShader:Zt.points_vert,fragmentShader:Zt.points_frag},dashed:{uniforms:Be([At.common,At.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Zt.linedashed_vert,fragmentShader:Zt.linedashed_frag},depth:{uniforms:Be([At.common,At.displacementmap]),vertexShader:Zt.depth_vert,fragmentShader:Zt.depth_frag},normal:{uniforms:Be([At.common,At.bumpmap,At.normalmap,At.displacementmap,{opacity:{value:1}}]),vertexShader:Zt.meshnormal_vert,fragmentShader:Zt.meshnormal_frag},sprite:{uniforms:Be([At.sprite,At.fog]),vertexShader:Zt.sprite_vert,fragmentShader:Zt.sprite_frag},background:{uniforms:{uvTransform:{value:new qt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Zt.background_vert,fragmentShader:Zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new qt}},vertexShader:Zt.backgroundCube_vert,fragmentShader:Zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Zt.cube_vert,fragmentShader:Zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Zt.equirect_vert,fragmentShader:Zt.equirect_frag},distanceRGBA:{uniforms:Be([At.common,At.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Zt.distanceRGBA_vert,fragmentShader:Zt.distanceRGBA_frag},shadow:{uniforms:Be([At.lights,At.fog,{color:{value:new Dt(0)},opacity:{value:1}}]),vertexShader:Zt.shadow_vert,fragmentShader:Zt.shadow_frag}};hn.physical={uniforms:Be([hn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new qt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new qt},clearcoatNormalScale:{value:new Tt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new qt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new qt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new qt},sheen:{value:0},sheenColor:{value:new Dt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new qt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new qt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new qt},transmissionSamplerSize:{value:new Tt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new qt},attenuationDistance:{value:0},attenuationColor:{value:new Dt(0)},specularColor:{value:new Dt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new qt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new qt},anisotropyVector:{value:new Tt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new qt}}]),vertexShader:Zt.meshphysical_vert,fragmentShader:Zt.meshphysical_frag};const nr={r:0,b:0,g:0},oi=new ge,Df=new se;function If(s,t,e,n,i,r,a){const o=new Dt(0);let c=r===!0?0:1,l,h,d=null,u=0,f=null;function g(M){let x=M.isScene===!0?M.background:null;return x&&x.isTexture&&(x=(M.backgroundBlurriness>0?e:t).get(x)),x}function v(M){let x=!1;const y=g(M);y===null?p(o,c):y&&y.isColor&&(p(y,1),x=!0);const T=s.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,a):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(s.autoClear||x)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function m(M,x){const y=g(x);y&&(y.isCubeTexture||y.mapping===Rs)?(h===void 0&&(h=new ae(new us(1,1,1),new Gn({name:"BackgroundCubeMaterial",uniforms:zi(hn.backgroundCube.uniforms),vertexShader:hn.backgroundCube.vertexShader,fragmentShader:hn.backgroundCube.fragmentShader,side:Oe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,S,P){this.matrixWorld.copyPosition(P.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(h)),oi.copy(x.backgroundRotation),oi.x*=-1,oi.y*=-1,oi.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(oi.y*=-1,oi.z*=-1),h.material.uniforms.envMap.value=y,h.material.uniforms.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Df.makeRotationFromEuler(oi)),h.material.toneMapped=Jt.getTransfer(y.colorSpace)!==ie,(d!==y||u!==y.version||f!==s.toneMapping)&&(h.material.needsUpdate=!0,d=y,u=y.version,f=s.toneMapping),h.layers.enableAll(),M.unshift(h,h.geometry,h.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new ae(new Cn(2,2),new Gn({name:"BackgroundMaterial",uniforms:zi(hn.background.uniforms),vertexShader:hn.background.vertexShader,fragmentShader:hn.background.fragmentShader,side:In,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,l.material.toneMapped=Jt.getTransfer(y.colorSpace)!==ie,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(d!==y||u!==y.version||f!==s.toneMapping)&&(l.material.needsUpdate=!0,d=y,u=y.version,f=s.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null))}function p(M,x){M.getRGB(nr,wc(s)),n.buffers.color.setClear(nr.r,nr.g,nr.b,x,a)}return{getClearColor:function(){return o},setClearColor:function(M,x=1){o.set(M),c=x,p(o,c)},getClearAlpha:function(){return c},setClearAlpha:function(M){c=M,p(o,c)},render:v,addToRenderList:m}}function Lf(s,t){const e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null);let r=i,a=!1;function o(_,A,B,N,V){let q=!1;const W=d(N,B,A);r!==W&&(r=W,l(r.object)),q=f(_,N,B,V),q&&g(_,N,B,V),V!==null&&t.update(V,s.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,y(_,A,B,N),V!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(V).buffer))}function c(){return s.createVertexArray()}function l(_){return s.bindVertexArray(_)}function h(_){return s.deleteVertexArray(_)}function d(_,A,B){const N=B.wireframe===!0;let V=n[_.id];V===void 0&&(V={},n[_.id]=V);let q=V[A.id];q===void 0&&(q={},V[A.id]=q);let W=q[N];return W===void 0&&(W=u(c()),q[N]=W),W}function u(_){const A=[],B=[],N=[];for(let V=0;V<e;V++)A[V]=0,B[V]=0,N[V]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:A,enabledAttributes:B,attributeDivisors:N,object:_,attributes:{},index:null}}function f(_,A,B,N){const V=r.attributes,q=A.attributes;let W=0;const Z=B.getAttributes();for(const Y in Z)if(Z[Y].location>=0){const ft=V[Y];let F=q[Y];if(F===void 0&&(Y==="instanceMatrix"&&_.instanceMatrix&&(F=_.instanceMatrix),Y==="instanceColor"&&_.instanceColor&&(F=_.instanceColor)),ft===void 0||ft.attribute!==F||F&&ft.data!==F.data)return!0;W++}return r.attributesNum!==W||r.index!==N}function g(_,A,B,N){const V={},q=A.attributes;let W=0;const Z=B.getAttributes();for(const Y in Z)if(Z[Y].location>=0){let ft=q[Y];ft===void 0&&(Y==="instanceMatrix"&&_.instanceMatrix&&(ft=_.instanceMatrix),Y==="instanceColor"&&_.instanceColor&&(ft=_.instanceColor));const F={};F.attribute=ft,ft&&ft.data&&(F.data=ft.data),V[Y]=F,W++}r.attributes=V,r.attributesNum=W,r.index=N}function v(){const _=r.newAttributes;for(let A=0,B=_.length;A<B;A++)_[A]=0}function m(_){p(_,0)}function p(_,A){const B=r.newAttributes,N=r.enabledAttributes,V=r.attributeDivisors;B[_]=1,N[_]===0&&(s.enableVertexAttribArray(_),N[_]=1),V[_]!==A&&(s.vertexAttribDivisor(_,A),V[_]=A)}function M(){const _=r.newAttributes,A=r.enabledAttributes;for(let B=0,N=A.length;B<N;B++)A[B]!==_[B]&&(s.disableVertexAttribArray(B),A[B]=0)}function x(_,A,B,N,V,q,W){W===!0?s.vertexAttribIPointer(_,A,B,V,q):s.vertexAttribPointer(_,A,B,N,V,q)}function y(_,A,B,N){v();const V=N.attributes,q=B.getAttributes(),W=A.defaultAttributeValues;for(const Z in q){const Y=q[Z];if(Y.location>=0){let ct=V[Z];if(ct===void 0&&(Z==="instanceMatrix"&&_.instanceMatrix&&(ct=_.instanceMatrix),Z==="instanceColor"&&_.instanceColor&&(ct=_.instanceColor)),ct!==void 0){const ft=ct.normalized,F=ct.itemSize,$=t.get(ct);if($===void 0)continue;const ut=$.buffer,U=$.type,z=$.bytesPerElement,X=U===s.INT||U===s.UNSIGNED_INT||ct.gpuType===Xr;if(ct.isInterleavedBufferAttribute){const Q=ct.data,rt=Q.stride,dt=ct.offset;if(Q.isInstancedInterleavedBuffer){for(let xt=0;xt<Y.locationSize;xt++)p(Y.location+xt,Q.meshPerAttribute);_.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let xt=0;xt<Y.locationSize;xt++)m(Y.location+xt);s.bindBuffer(s.ARRAY_BUFFER,ut);for(let xt=0;xt<Y.locationSize;xt++)x(Y.location+xt,F/Y.locationSize,U,ft,rt*z,(dt+F/Y.locationSize*xt)*z,X)}else{if(ct.isInstancedBufferAttribute){for(let Q=0;Q<Y.locationSize;Q++)p(Y.location+Q,ct.meshPerAttribute);_.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ct.meshPerAttribute*ct.count)}else for(let Q=0;Q<Y.locationSize;Q++)m(Y.location+Q);s.bindBuffer(s.ARRAY_BUFFER,ut);for(let Q=0;Q<Y.locationSize;Q++)x(Y.location+Q,F/Y.locationSize,U,ft,F*z,F/Y.locationSize*Q*z,X)}}else if(W!==void 0){const ft=W[Z];if(ft!==void 0)switch(ft.length){case 2:s.vertexAttrib2fv(Y.location,ft);break;case 3:s.vertexAttrib3fv(Y.location,ft);break;case 4:s.vertexAttrib4fv(Y.location,ft);break;default:s.vertexAttrib1fv(Y.location,ft)}}}}M()}function T(){D();for(const _ in n){const A=n[_];for(const B in A){const N=A[B];for(const V in N)h(N[V].object),delete N[V];delete A[B]}delete n[_]}}function S(_){if(n[_.id]===void 0)return;const A=n[_.id];for(const B in A){const N=A[B];for(const V in N)h(N[V].object),delete N[V];delete A[B]}delete n[_.id]}function P(_){for(const A in n){const B=n[A];if(B[_.id]===void 0)continue;const N=B[_.id];for(const V in N)h(N[V].object),delete N[V];delete B[_.id]}}function D(){b(),a=!0,r!==i&&(r=i,l(r.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:D,resetDefaultState:b,dispose:T,releaseStatesOfGeometry:S,releaseStatesOfProgram:P,initAttributes:v,enableAttribute:m,disableUnusedAttributes:M}}function Ff(s,t,e){let n;function i(l){n=l}function r(l,h){s.drawArrays(n,l,h),e.update(h,n,1)}function a(l,h,d){d!==0&&(s.drawArraysInstanced(n,l,h,d),e.update(h,n,d))}function o(l,h,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,d);let f=0;for(let g=0;g<d;g++)f+=h[g];e.update(f,n,1)}function c(l,h,d,u){if(d===0)return;const f=t.get("WEBGL_multi_draw");if(f===null)for(let g=0;g<l.length;g++)a(l[g],h[g],u[g]);else{f.multiDrawArraysInstancedWEBGL(n,l,0,h,0,u,0,d);let g=0;for(let v=0;v<d;v++)g+=h[v]*u[v];e.update(g,n,1)}}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o,this.renderMultiDrawInstances=c}function Nf(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){const P=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(P.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(P){return!(P!==We&&n.convert(P)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(P){const D=P===ts&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(P!==xn&&n.convert(P)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE)&&P!==ln&&!D)}function c(P){if(P==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";P="mediump"}return P==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp";const h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);const d=e.logarithmicDepthBuffer===!0,u=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),g=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),M=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),x=s.getParameter(s.MAX_VARYING_VECTORS),y=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),T=g>0,S=s.getParameter(s.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:d,reverseDepthBuffer:u,maxTextures:f,maxVertexTextures:g,maxTextureSize:v,maxCubemapSize:m,maxAttributes:p,maxVertexUniforms:M,maxVaryings:x,maxFragmentUniforms:y,vertexTextures:T,maxSamples:S}}function Uf(s){const t=this;let e=null,n=0,i=!1,r=!1;const a=new Wn,o=new qt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(d,u){const f=d.length!==0||u||n!==0||i;return i=u,n=d.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,u){e=h(d,u,0)},this.setState=function(d,u,f){const g=d.clippingPlanes,v=d.clipIntersection,m=d.clipShadows,p=s.get(d);if(!i||g===null||g.length===0||r&&!m)r?h(null):l();else{const M=r?0:n,x=M*4;let y=p.clippingState||null;c.value=y,y=h(g,u,x,f);for(let T=0;T!==x;++T)y[T]=e[T];p.clippingState=y,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,u,f,g){const v=d!==null?d.length:0;let m=null;if(v!==0){if(m=c.value,g!==!0||m===null){const p=f+v*4,M=u.matrixWorldInverse;o.getNormalMatrix(M),(m===null||m.length<p)&&(m=new Float32Array(p));for(let x=0,y=f;x!==v;++x,y+=4)a.copy(d[x]).applyMatrix4(M,o),a.normal.toArray(m,y),m[y+3]=a.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}function Bf(s){let t=new WeakMap;function e(a,o){return o===kr?a.mapping=yi:o===Gr&&(a.mapping=Mi),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===kr||o===Gr)if(t.has(a)){const c=t.get(a).texture;return e(c,a.mapping)}else{const c=a.image;if(c&&c.height>0){const l=new Au(c.height);return l.fromEquirectangularTexture(s,a),t.set(a,l),a.addEventListener("dispose",i),e(l.texture,a.mapping)}else return null}}return a}function i(a){const o=a.target;o.removeEventListener("dispose",i);const c=t.get(o);c!==void 0&&(t.delete(o),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class Ya extends Ac{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=i+e,c=i-e;if(this.view!==null&&this.view.enabled){const l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Gi=4,Ic=[.125,.215,.35,.446,.526,.582],ci=20,Za=new Ya,Lc=new Dt;let $a=null,ja=0,Ja=0,Ka=!1;const li=(1+Math.sqrt(5))/2,Hi=1/li,Fc=[new L(-li,Hi,0),new L(li,Hi,0),new L(-Hi,0,li),new L(Hi,0,li),new L(0,li,-Hi),new L(0,li,Hi),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)];class Qa{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,i=100){$a=this._renderer.getRenderTarget(),ja=this._renderer.getActiveCubeFace(),Ja=this._renderer.getActiveMipmapLevel(),Ka=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,i,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Bc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Uc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget($a,ja,Ja),this._renderer.xr.enabled=Ka,t.scissorTest=!1,ir(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===yi||t.mapping===Mi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),$a=this._renderer.getRenderTarget(),ja=this._renderer.getActiveCubeFace(),Ja=this._renderer.getActiveMipmapLevel(),Ka=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Ce,minFilter:Ce,generateMipmaps:!1,type:ts,format:We,colorSpace:Ti,depthBuffer:!1},i=Nc(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Nc(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Of(r)),this._blurMaterial=zf(r,t,e)}return i}_compileMaterial(t){const e=new ae(this._lodPlanes[0],t);this._renderer.compile(e,Za)}_sceneToCubeUV(t,e,n,i){const o=new $e(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,u=h.toneMapping;h.getClearColor(Lc),h.toneMapping=Fn,h.autoClear=!1;const f=new si({name:"PMREM.Background",side:Oe,depthWrite:!1,depthTest:!1}),g=new ae(new us,f);let v=!1;const m=t.background;m?m.isColor&&(f.color.copy(m),t.background=null,v=!0):(f.color.copy(Lc),v=!0);for(let p=0;p<6;p++){const M=p%3;M===0?(o.up.set(0,c[p],0),o.lookAt(l[p],0,0)):M===1?(o.up.set(0,0,c[p]),o.lookAt(0,l[p],0)):(o.up.set(0,c[p],0),o.lookAt(0,0,l[p]));const x=this._cubeSize;ir(i,M*x,p>2?x:0,x,x),h.setRenderTarget(i),v&&h.render(g,o),h.render(t,o)}g.geometry.dispose(),g.material.dispose(),h.toneMapping=u,h.autoClear=d,t.background=m}_textureToCubeUV(t,e){const n=this._renderer,i=t.mapping===yi||t.mapping===Mi;i?(this._cubemapMaterial===null&&(this._cubemapMaterial=Bc()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Uc());const r=i?this._cubemapMaterial:this._equirectMaterial,a=new ae(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const c=this._cubeSize;ir(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(a,Za)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;const i=this._lodPlanes.length;for(let r=1;r<i;r++){const a=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),o=Fc[(i-r-1)%Fc.length];this._blur(t,r-1,r,a,o)}e.autoClear=n}_blur(t,e,n,i,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,i,"latitudinal",r),this._halfBlur(a,t,n,n,i,"longitudinal",r)}_halfBlur(t,e,n,i,r,a,o){const c=this._renderer,l=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new ae(this._lodPlanes[i],l),u=l.uniforms,f=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*f):2*Math.PI/(2*ci-1),v=r/g,m=isFinite(r)?1+Math.floor(h*v):ci;m>ci&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${ci}`);const p=[];let M=0;for(let P=0;P<ci;++P){const D=P/v,b=Math.exp(-D*D/2);p.push(b),P===0?M+=b:P<m&&(M+=2*b)}for(let P=0;P<p.length;P++)p[P]=p[P]/M;u.envMap.value=t.texture,u.samples.value=m,u.weights.value=p,u.latitudinal.value=a==="latitudinal",o&&(u.poleAxis.value=o);const{_lodMax:x}=this;u.dTheta.value=g,u.mipInt.value=x-n;const y=this._sizeLods[i],T=3*y*(i>x-Gi?i-x+Gi:0),S=4*(this._cubeSize-y);ir(e,T,S,3*y,2*y),c.setRenderTarget(e),c.render(d,Za)}}function Of(s){const t=[],e=[],n=[];let i=s;const r=s-Gi+1+Ic.length;for(let a=0;a<r;a++){const o=Math.pow(2,i);e.push(o);let c=1/o;a>s-Gi?c=Ic[a-s+Gi-1]:a===0&&(c=0),n.push(c);const l=1/(o-2),h=-l,d=1+l,u=[h,h,d,h,d,d,h,h,d,d,h,d],f=6,g=6,v=3,m=2,p=1,M=new Float32Array(v*g*f),x=new Float32Array(m*g*f),y=new Float32Array(p*g*f);for(let S=0;S<f;S++){const P=S%3*2/3-1,D=S>2?0:-1,b=[P,D,0,P+2/3,D,0,P+2/3,D+1,0,P,D,0,P+2/3,D+1,0,P,D+1,0];M.set(b,v*g*S),x.set(u,m*g*S);const _=[S,S,S,S,S,S];y.set(_,p*g*S)}const T=new Ue;T.setAttribute("position",new re(M,v)),T.setAttribute("uv",new re(x,m)),T.setAttribute("faceIndex",new re(y,p)),t.push(T),i>Gi&&i--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Nc(s,t,e){const n=new ei(s,t,e);return n.texture.mapping=Rs,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function ir(s,t,e,n,i){s.viewport.set(t,e,n,i),s.scissor.set(t,e,n,i)}function zf(s,t,e){const n=new Float32Array(ci),i=new L(0,1,0);return new Gn({name:"SphericalGaussianBlur",defines:{n:ci,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${s}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:to(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function Uc(){return new Gn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:to(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function Bc(){return new Gn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:to(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function to(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Vf(s){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const c=o.mapping,l=c===kr||c===Gr,h=c===yi||c===Mi;if(l||h){let d=t.get(o);const u=d!==void 0?d.texture.pmremVersion:0;if(o.isRenderTargetTexture&&o.pmremVersion!==u)return e===null&&(e=new Qa(s)),d=l?e.fromEquirectangular(o,d):e.fromCubemap(o,d),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),d.texture;if(d!==void 0)return d.texture;{const f=o.image;return l&&f&&f.height>0||h&&f&&i(f)?(e===null&&(e=new Qa(s)),d=l?e.fromEquirectangular(o):e.fromCubemap(o),d.texture.pmremVersion=o.pmremVersion,t.set(o,d),o.addEventListener("dispose",r),d.texture):null}}}return o}function i(o){let c=0;const l=6;for(let h=0;h<l;h++)o[h]!==void 0&&c++;return c===l}function r(o){const c=o.target;c.removeEventListener("dispose",r);const l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function kf(s){const t={};function e(n){if(t[n]!==void 0)return t[n];let i;switch(n){case"WEBGL_depth_texture":i=s.getExtension("WEBGL_depth_texture")||s.getExtension("MOZ_WEBGL_depth_texture")||s.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":i=s.getExtension("EXT_texture_filter_anisotropic")||s.getExtension("MOZ_EXT_texture_filter_anisotropic")||s.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":i=s.getExtension("WEBGL_compressed_texture_s3tc")||s.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":i=s.getExtension("WEBGL_compressed_texture_pvrtc")||s.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:i=s.getExtension(n)}return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){const i=e(n);return i===null&&ss("THREE.WebGLRenderer: "+n+" extension not supported."),i}}}function Gf(s,t,e,n){const i={},r=new WeakMap;function a(d){const u=d.target;u.index!==null&&t.remove(u.index);for(const g in u.attributes)t.remove(u.attributes[g]);for(const g in u.morphAttributes){const v=u.morphAttributes[g];for(let m=0,p=v.length;m<p;m++)t.remove(v[m])}u.removeEventListener("dispose",a),delete i[u.id];const f=r.get(u);f&&(t.remove(f),r.delete(u)),n.releaseStatesOfGeometry(u),u.isInstancedBufferGeometry===!0&&delete u._maxInstanceCount,e.memory.geometries--}function o(d,u){return i[u.id]===!0||(u.addEventListener("dispose",a),i[u.id]=!0,e.memory.geometries++),u}function c(d){const u=d.attributes;for(const g in u)t.update(u[g],s.ARRAY_BUFFER);const f=d.morphAttributes;for(const g in f){const v=f[g];for(let m=0,p=v.length;m<p;m++)t.update(v[m],s.ARRAY_BUFFER)}}function l(d){const u=[],f=d.index,g=d.attributes.position;let v=0;if(f!==null){const M=f.array;v=f.version;for(let x=0,y=M.length;x<y;x+=3){const T=M[x+0],S=M[x+1],P=M[x+2];u.push(T,S,S,P,P,T)}}else if(g!==void 0){const M=g.array;v=g.version;for(let x=0,y=M.length/3-1;x<y;x+=3){const T=x+0,S=x+1,P=x+2;u.push(T,S,S,P,P,T)}}else return;const m=new(ec(u)?Sc:_c)(u,1);m.version=v;const p=r.get(d);p&&t.remove(p),r.set(d,m)}function h(d){const u=r.get(d);if(u){const f=d.index;f!==null&&u.version<f.version&&l(d)}else l(d);return r.get(d)}return{get:o,update:c,getWireframeAttribute:h}}function Hf(s,t,e){let n;function i(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function c(u,f){s.drawElements(n,f,r,u*a),e.update(f,n,1)}function l(u,f,g){g!==0&&(s.drawElementsInstanced(n,f,r,u*a,g),e.update(f,n,g))}function h(u,f,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,g);let m=0;for(let p=0;p<g;p++)m+=f[p];e.update(m,n,1)}function d(u,f,g,v){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let p=0;p<u.length;p++)l(u[p]/a,f[p],v[p]);else{m.multiDrawElementsInstancedWEBGL(n,f,0,r,u,0,v,0,g);let p=0;for(let M=0;M<g;M++)p+=f[M]*v[M];e.update(p,n,1)}}this.setMode=i,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=d}function Wf(s){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function Xf(s,t,e){const n=new WeakMap,i=new me;function r(a,o,c){const l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=h!==void 0?h.length:0;let u=n.get(o);if(u===void 0||u.count!==d){let b=function(){P.dispose(),n.delete(o),o.removeEventListener("dispose",b)};u!==void 0&&u.texture.dispose();const f=o.morphAttributes.position!==void 0,g=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],p=o.morphAttributes.normal||[],M=o.morphAttributes.color||[];let x=0;f===!0&&(x=1),g===!0&&(x=2),v===!0&&(x=3);let y=o.attributes.position.count*x,T=1;y>t.maxTextureSize&&(T=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);const S=new Float32Array(y*T*4*d),P=new lc(S,y,T,d);P.type=ln,P.needsUpdate=!0;const D=x*4;for(let _=0;_<d;_++){const A=m[_],B=p[_],N=M[_],V=y*T*4*_;for(let q=0;q<A.count;q++){const W=q*D;f===!0&&(i.fromBufferAttribute(A,q),S[V+W+0]=i.x,S[V+W+1]=i.y,S[V+W+2]=i.z,S[V+W+3]=0),g===!0&&(i.fromBufferAttribute(B,q),S[V+W+4]=i.x,S[V+W+5]=i.y,S[V+W+6]=i.z,S[V+W+7]=0),v===!0&&(i.fromBufferAttribute(N,q),S[V+W+8]=i.x,S[V+W+9]=i.y,S[V+W+10]=i.z,S[V+W+11]=N.itemSize===4?i.w:1)}}u={count:d,texture:P,size:new Tt(y,T)},n.set(o,u),o.addEventListener("dispose",b)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let f=0;for(let v=0;v<l.length;v++)f+=l[v];const g=o.morphTargetsRelative?1:1-f;c.getUniforms().setValue(s,"morphTargetBaseInfluence",g),c.getUniforms().setValue(s,"morphTargetInfluences",l)}c.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function qf(s,t,e,n){let i=new WeakMap;function r(c){const l=n.render.frame,h=c.geometry,d=t.get(c,h);if(i.get(d)!==l&&(t.update(d),i.set(d,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",o)===!1&&c.addEventListener("dispose",o),i.get(c)!==l&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),i.set(c,l))),c.isSkinnedMesh){const u=c.skeleton;i.get(u)!==l&&(u.update(),i.set(u,l))}return d}function a(){i=new WeakMap}function o(c){const l=c.target;l.removeEventListener("dispose",o),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:a}}class Oc extends Pe{constructor(t,e,n,i,r,a,o,c,l,h=_i){if(h!==_i&&h!==Si)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===_i&&(n=Qn),n===void 0&&h===Si&&(n=xi),super(null,i,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:He,this.minFilter=c!==void 0?c:He,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const zc=new Pe,Vc=new Oc(1,1),kc=new lc,Gc=new uu,Hc=new Pc,Wc=[],Xc=[],qc=new Float32Array(16),Yc=new Float32Array(9),Zc=new Float32Array(4);function Wi(s,t,e){const n=s[0];if(n<=0||n>0)return s;const i=t*e;let r=Wc[i];if(r===void 0&&(r=new Float32Array(i),Wc[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function Se(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function Te(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function sr(s,t){let e=Xc[t];e===void 0&&(e=new Int32Array(t),Xc[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function Yf(s,t){const e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function Zf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;s.uniform2fv(this.addr,t),Te(e,t)}}function $f(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Se(e,t))return;s.uniform3fv(this.addr,t),Te(e,t)}}function jf(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;s.uniform4fv(this.addr,t),Te(e,t)}}function Jf(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Te(e,t)}else{if(Se(e,n))return;Zc.set(n),s.uniformMatrix2fv(this.addr,!1,Zc),Te(e,n)}}function Kf(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Te(e,t)}else{if(Se(e,n))return;Yc.set(n),s.uniformMatrix3fv(this.addr,!1,Yc),Te(e,n)}}function Qf(s,t){const e=this.cache,n=t.elements;if(n===void 0){if(Se(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Te(e,t)}else{if(Se(e,n))return;qc.set(n),s.uniformMatrix4fv(this.addr,!1,qc),Te(e,n)}}function tp(s,t){const e=this.cache;e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function ep(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;s.uniform2iv(this.addr,t),Te(e,t)}}function np(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Se(e,t))return;s.uniform3iv(this.addr,t),Te(e,t)}}function ip(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;s.uniform4iv(this.addr,t),Te(e,t)}}function sp(s,t){const e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function rp(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Se(e,t))return;s.uniform2uiv(this.addr,t),Te(e,t)}}function ap(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Se(e,t))return;s.uniform3uiv(this.addr,t),Te(e,t)}}function op(s,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Se(e,t))return;s.uniform4uiv(this.addr,t),Te(e,t)}}function cp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?(Vc.compareFunction=Jo,r=Vc):r=zc,e.setTexture2D(t||r,i)}function lp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||Gc,i)}function hp(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTextureCube(t||Hc,i)}function up(s,t,e){const n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||kc,i)}function dp(s){switch(s){case 5126:return Yf;case 35664:return Zf;case 35665:return $f;case 35666:return jf;case 35674:return Jf;case 35675:return Kf;case 35676:return Qf;case 5124:case 35670:return tp;case 35667:case 35671:return ep;case 35668:case 35672:return np;case 35669:case 35673:return ip;case 5125:return sp;case 36294:return rp;case 36295:return ap;case 36296:return op;case 35678:case 36198:case 36298:case 36306:case 35682:return cp;case 35679:case 36299:case 36307:return lp;case 35680:case 36300:case 36308:case 36293:return hp;case 36289:case 36303:case 36311:case 36292:return up}}function fp(s,t){s.uniform1fv(this.addr,t)}function pp(s,t){const e=Wi(t,this.size,2);s.uniform2fv(this.addr,e)}function mp(s,t){const e=Wi(t,this.size,3);s.uniform3fv(this.addr,e)}function gp(s,t){const e=Wi(t,this.size,4);s.uniform4fv(this.addr,e)}function vp(s,t){const e=Wi(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function yp(s,t){const e=Wi(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Mp(s,t){const e=Wi(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function xp(s,t){s.uniform1iv(this.addr,t)}function _p(s,t){s.uniform2iv(this.addr,t)}function Sp(s,t){s.uniform3iv(this.addr,t)}function Tp(s,t){s.uniform4iv(this.addr,t)}function bp(s,t){s.uniform1uiv(this.addr,t)}function Ep(s,t){s.uniform2uiv(this.addr,t)}function wp(s,t){s.uniform3uiv(this.addr,t)}function Ap(s,t){s.uniform4uiv(this.addr,t)}function Cp(s,t,e){const n=this.cache,i=t.length,r=sr(e,i);Se(n,r)||(s.uniform1iv(this.addr,r),Te(n,r));for(let a=0;a!==i;++a)e.setTexture2D(t[a]||zc,r[a])}function Rp(s,t,e){const n=this.cache,i=t.length,r=sr(e,i);Se(n,r)||(s.uniform1iv(this.addr,r),Te(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||Gc,r[a])}function Pp(s,t,e){const n=this.cache,i=t.length,r=sr(e,i);Se(n,r)||(s.uniform1iv(this.addr,r),Te(n,r));for(let a=0;a!==i;++a)e.setTextureCube(t[a]||Hc,r[a])}function Dp(s,t,e){const n=this.cache,i=t.length,r=sr(e,i);Se(n,r)||(s.uniform1iv(this.addr,r),Te(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||kc,r[a])}function Ip(s){switch(s){case 5126:return fp;case 35664:return pp;case 35665:return mp;case 35666:return gp;case 35674:return vp;case 35675:return yp;case 35676:return Mp;case 5124:case 35670:return xp;case 35667:case 35671:return _p;case 35668:case 35672:return Sp;case 35669:case 35673:return Tp;case 5125:return bp;case 36294:return Ep;case 36295:return wp;case 36296:return Ap;case 35678:case 36198:case 36298:case 36306:case 35682:return Cp;case 35679:case 36299:case 36307:return Rp;case 35680:case 36300:case 36308:case 36293:return Pp;case 36289:case 36303:case 36311:case 36292:return Dp}}class Lp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=dp(e.type)}}class Fp{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Ip(e.type)}}class Np{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const i=this.seq;for(let r=0,a=i.length;r!==a;++r){const o=i[r];o.setValue(t,e[o.id],n)}}}const eo=/(\w+)(\])?(\[|\.)?/g;function $c(s,t){s.seq.push(t),s.map[t.id]=t}function Up(s,t,e){const n=s.name,i=n.length;for(eo.lastIndex=0;;){const r=eo.exec(n),a=eo.lastIndex;let o=r[1];const c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===i){$c(e,l===void 0?new Lp(o,s,t):new Fp(o,s,t));break}else{let d=e.map[o];d===void 0&&(d=new Np(o),$c(e,d)),e=d}}}class rr{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let i=0;i<n;++i){const r=t.getActiveUniform(e,i),a=t.getUniformLocation(e,r.name);Up(r,a,this)}}setValue(t,e,n,i){const r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){const i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){const o=e[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,i)}}static seqWithValue(t,e){const n=[];for(let i=0,r=t.length;i!==r;++i){const a=t[i];a.id in e&&n.push(a)}return n}}function jc(s,t,e){const n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}const Bp=37297;let Op=0;function zp(s,t){const e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}const Jc=new qt;function Vp(s){Jt._getMatrix(Jc,Jt.workingColorSpace,s);const t=`mat3( ${Jc.elements.map(e=>e.toFixed(4))} )`;switch(Jt.getTransfer(s)){case Us:return[t,"LinearTransferOETF"];case ie:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Kc(s,t,e){const n=s.getShaderParameter(t,s.COMPILE_STATUS),i=s.getShaderInfoLog(t).trim();if(n&&i==="")return"";const r=/ERROR: 0:(\d+)/.exec(i);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+i+`

`+zp(s.getShaderSource(t),a)}else return i}function kp(s,t){const e=Vp(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function Gp(s,t){let e;switch(t){case Th:e="Linear";break;case bh:e="Reinhard";break;case Eh:e="Cineon";break;case Oo:e="ACESFilmic";break;case Ah:e="AgX";break;case Ch:e="Neutral";break;case wh:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}const ar=new L;function Hp(){Jt.getLuminanceCoefficients(ar);const s=ar.x.toFixed(4),t=ar.y.toFixed(4),e=ar.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Wp(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ds).join(`
`)}function Xp(s){const t=[];for(const e in s){const n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function qp(s,t){const e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){const r=s.getActiveAttrib(t,i),a=r.name;let o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function ds(s){return s!==""}function Qc(s,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function tl(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Yp=/^[ \t]*#include +<([\w\d./]+)>/gm;function no(s){return s.replace(Yp,$p)}const Zp=new Map;function $p(s,t){let e=Zt[t];if(e===void 0){const n=Zp.get(t);if(n!==void 0)e=Zt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return no(e)}const jp=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function el(s){return s.replace(jp,Jp)}function Jp(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function nl(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Kp(s){let t="SHADOWMAP_TYPE_BASIC";return s.shadowMapType===Io?t="SHADOWMAP_TYPE_PCF":s.shadowMapType===Lo?t="SHADOWMAP_TYPE_PCF_SOFT":s.shadowMapType===yn&&(t="SHADOWMAP_TYPE_VSM"),t}function Qp(s){let t="ENVMAP_TYPE_CUBE";if(s.envMap)switch(s.envMapMode){case yi:case Mi:t="ENVMAP_TYPE_CUBE";break;case Rs:t="ENVMAP_TYPE_CUBE_UV";break}return t}function tm(s){let t="ENVMAP_MODE_REFLECTION";if(s.envMap)switch(s.envMapMode){case Mi:t="ENVMAP_MODE_REFRACTION";break}return t}function em(s){let t="ENVMAP_BLENDING_NONE";if(s.envMap)switch(s.combine){case Bo:t="ENVMAP_BLENDING_MULTIPLY";break;case _h:t="ENVMAP_BLENDING_MIX";break;case Sh:t="ENVMAP_BLENDING_ADD";break}return t}function nm(s){const t=s.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function im(s,t,e,n){const i=s.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const c=Kp(e),l=Qp(e),h=tm(e),d=em(e),u=nm(e),f=Wp(e),g=Xp(r),v=i.createProgram();let m,p,M=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ds).join(`
`),m.length>0&&(m+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ds).join(`
`),p.length>0&&(p+=`
`)):(m=[nl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ds).join(`
`),p=[nl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Fn?"#define TONE_MAPPING":"",e.toneMapping!==Fn?Zt.tonemapping_pars_fragment:"",e.toneMapping!==Fn?Gp("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Zt.colorspace_pars_fragment,kp("linearToOutputTexel",e.outputColorSpace),Hp(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ds).join(`
`)),a=no(a),a=Qc(a,e),a=tl(a,e),o=no(o),o=Qc(o,e),o=tl(o,e),a=el(a),o=el(o),e.isRawShaderMaterial!==!0&&(M=`#version 300 es
`,m=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+m,p=["#define varying in",e.glslVersion===Qo?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Qo?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);const x=M+m+a,y=M+p+o,T=jc(i,i.VERTEX_SHADER,x),S=jc(i,i.FRAGMENT_SHADER,y);i.attachShader(v,T),i.attachShader(v,S),e.index0AttributeName!==void 0?i.bindAttribLocation(v,0,e.index0AttributeName):e.morphTargets===!0&&i.bindAttribLocation(v,0,"position"),i.linkProgram(v);function P(A){if(s.debug.checkShaderErrors){const B=i.getProgramInfoLog(v).trim(),N=i.getShaderInfoLog(T).trim(),V=i.getShaderInfoLog(S).trim();let q=!0,W=!0;if(i.getProgramParameter(v,i.LINK_STATUS)===!1)if(q=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,v,T,S);else{const Z=Kc(i,T,"vertex"),Y=Kc(i,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(v,i.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+B+`
`+Z+`
`+Y)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):(N===""||V==="")&&(W=!1);W&&(A.diagnostics={runnable:q,programLog:B,vertexShader:{log:N,prefix:m},fragmentShader:{log:V,prefix:p}})}i.deleteShader(T),i.deleteShader(S),D=new rr(i,v),b=qp(i,v)}let D;this.getUniforms=function(){return D===void 0&&P(this),D};let b;this.getAttributes=function(){return b===void 0&&P(this),b};let _=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=i.getProgramParameter(v,Bp)),_},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(v),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Op++,this.cacheKey=t,this.usedTimes=1,this.program=v,this.vertexShader=T,this.fragmentShader=S,this}let sm=0;class rm{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,i=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(i)===!1&&(a.add(i),i.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new am(t),e.set(t,n)),n}}class am{constructor(t){this.id=sm++,this.code=t,this.usedTimes=0}}function om(s,t,e,n,i,r,a){const o=new La,c=new rm,l=new Set,h=[],d=i.logarithmicDepthBuffer,u=i.vertexTextures;let f=i.precision;const g={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function v(b){return l.add(b),b===0?"uv":`uv${b}`}function m(b,_,A,B,N){const V=B.fog,q=N.geometry,W=b.isMeshStandardMaterial?B.environment:null,Z=(b.isMeshStandardMaterial?e:t).get(b.envMap||W),Y=Z&&Z.mapping===Rs?Z.image.height:null,ct=g[b.type];b.precision!==null&&(f=i.getMaxPrecision(b.precision),f!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",f,"instead."));const ft=q.morphAttributes.position||q.morphAttributes.normal||q.morphAttributes.color,F=ft!==void 0?ft.length:0;let $=0;q.morphAttributes.position!==void 0&&($=1),q.morphAttributes.normal!==void 0&&($=2),q.morphAttributes.color!==void 0&&($=3);let ut,U,z,X;if(ct){const ne=hn[ct];ut=ne.vertexShader,U=ne.fragmentShader}else ut=b.vertexShader,U=b.fragmentShader,c.update(b),z=c.getVertexShaderID(b),X=c.getFragmentShaderID(b);const Q=s.getRenderTarget(),rt=s.state.buffers.depth.getReversed(),dt=N.isInstancedMesh===!0,xt=N.isBatchedMesh===!0,Ot=!!b.map,it=!!b.matcap,lt=!!Z,I=!!b.aoMap,Et=!!b.lightMap,nt=!!b.bumpMap,mt=!!b.normalMap,pt=!!b.displacementMap,bt=!!b.emissiveMap,vt=!!b.metalnessMap,w=!!b.roughnessMap,E=b.anisotropy>0,k=b.clearcoat>0,J=b.dispersion>0,st=b.iridescence>0,tt=b.sheen>0,Ct=b.transmission>0,St=E&&!!b.anisotropyMap,wt=k&&!!b.clearcoatMap,Xt=k&&!!b.clearcoatNormalMap,ot=k&&!!b.clearcoatRoughnessMap,_t=st&&!!b.iridescenceMap,Lt=st&&!!b.iridescenceThicknessMap,Ft=tt&&!!b.sheenColorMap,yt=tt&&!!b.sheenRoughnessMap,kt=!!b.specularMap,zt=!!b.specularColorMap,$t=!!b.specularIntensityMap,O=Ct&&!!b.transmissionMap,gt=Ct&&!!b.thicknessMap,et=!!b.gradientMap,at=!!b.alphaMap,Rt=b.alphaTest>0,Pt=!!b.alphaHash,Ht=!!b.extensions;let he=Fn;b.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(he=s.toneMapping);const Le={shaderID:ct,shaderType:b.type,shaderName:b.name,vertexShader:ut,fragmentShader:U,defines:b.defines,customVertexShaderID:z,customFragmentShaderID:X,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:f,batching:xt,batchingColor:xt&&N._colorsTexture!==null,instancing:dt,instancingColor:dt&&N.instanceColor!==null,instancingMorph:dt&&N.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:Q===null?s.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:Ti,alphaToCoverage:!!b.alphaToCoverage,map:Ot,matcap:it,envMap:lt,envMapMode:lt&&Z.mapping,envMapCubeUVHeight:Y,aoMap:I,lightMap:Et,bumpMap:nt,normalMap:mt,displacementMap:u&&pt,emissiveMap:bt,normalMapObjectSpace:mt&&b.normalMapType===Ih,normalMapTangentSpace:mt&&b.normalMapType===$o,metalnessMap:vt,roughnessMap:w,anisotropy:E,anisotropyMap:St,clearcoat:k,clearcoatMap:wt,clearcoatNormalMap:Xt,clearcoatRoughnessMap:ot,dispersion:J,iridescence:st,iridescenceMap:_t,iridescenceThicknessMap:Lt,sheen:tt,sheenColorMap:Ft,sheenRoughnessMap:yt,specularMap:kt,specularColorMap:zt,specularIntensityMap:$t,transmission:Ct,transmissionMap:O,thicknessMap:gt,gradientMap:et,opaque:b.transparent===!1&&b.blending===gi&&b.alphaToCoverage===!1,alphaMap:at,alphaTest:Rt,alphaHash:Pt,combine:b.combine,mapUv:Ot&&v(b.map.channel),aoMapUv:I&&v(b.aoMap.channel),lightMapUv:Et&&v(b.lightMap.channel),bumpMapUv:nt&&v(b.bumpMap.channel),normalMapUv:mt&&v(b.normalMap.channel),displacementMapUv:pt&&v(b.displacementMap.channel),emissiveMapUv:bt&&v(b.emissiveMap.channel),metalnessMapUv:vt&&v(b.metalnessMap.channel),roughnessMapUv:w&&v(b.roughnessMap.channel),anisotropyMapUv:St&&v(b.anisotropyMap.channel),clearcoatMapUv:wt&&v(b.clearcoatMap.channel),clearcoatNormalMapUv:Xt&&v(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ot&&v(b.clearcoatRoughnessMap.channel),iridescenceMapUv:_t&&v(b.iridescenceMap.channel),iridescenceThicknessMapUv:Lt&&v(b.iridescenceThicknessMap.channel),sheenColorMapUv:Ft&&v(b.sheenColorMap.channel),sheenRoughnessMapUv:yt&&v(b.sheenRoughnessMap.channel),specularMapUv:kt&&v(b.specularMap.channel),specularColorMapUv:zt&&v(b.specularColorMap.channel),specularIntensityMapUv:$t&&v(b.specularIntensityMap.channel),transmissionMapUv:O&&v(b.transmissionMap.channel),thicknessMapUv:gt&&v(b.thicknessMap.channel),alphaMapUv:at&&v(b.alphaMap.channel),vertexTangents:!!q.attributes.tangent&&(mt||E),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!q.attributes.color&&q.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!q.attributes.uv&&(Ot||at),fog:!!V,useFog:b.fog===!0,fogExp2:!!V&&V.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:d,reverseDepthBuffer:rt,skinning:N.isSkinnedMesh===!0,morphTargets:q.morphAttributes.position!==void 0,morphNormals:q.morphAttributes.normal!==void 0,morphColors:q.morphAttributes.color!==void 0,morphTargetsCount:F,morphTextureStride:$,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:b.dithering,shadowMapEnabled:s.shadowMap.enabled&&A.length>0,shadowMapType:s.shadowMap.type,toneMapping:he,decodeVideoTexture:Ot&&b.map.isVideoTexture===!0&&Jt.getTransfer(b.map.colorSpace)===ie,decodeVideoTextureEmissive:bt&&b.emissiveMap.isVideoTexture===!0&&Jt.getTransfer(b.emissiveMap.colorSpace)===ie,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===be,flipSided:b.side===Oe,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Ht&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ht&&b.extensions.multiDraw===!0||xt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return Le.vertexUv1s=l.has(1),Le.vertexUv2s=l.has(2),Le.vertexUv3s=l.has(3),l.clear(),Le}function p(b){const _=[];if(b.shaderID?_.push(b.shaderID):(_.push(b.customVertexShaderID),_.push(b.customFragmentShaderID)),b.defines!==void 0)for(const A in b.defines)_.push(A),_.push(b.defines[A]);return b.isRawShaderMaterial===!1&&(M(_,b),x(_,b),_.push(s.outputColorSpace)),_.push(b.customProgramCacheKey),_.join()}function M(b,_){b.push(_.precision),b.push(_.outputColorSpace),b.push(_.envMapMode),b.push(_.envMapCubeUVHeight),b.push(_.mapUv),b.push(_.alphaMapUv),b.push(_.lightMapUv),b.push(_.aoMapUv),b.push(_.bumpMapUv),b.push(_.normalMapUv),b.push(_.displacementMapUv),b.push(_.emissiveMapUv),b.push(_.metalnessMapUv),b.push(_.roughnessMapUv),b.push(_.anisotropyMapUv),b.push(_.clearcoatMapUv),b.push(_.clearcoatNormalMapUv),b.push(_.clearcoatRoughnessMapUv),b.push(_.iridescenceMapUv),b.push(_.iridescenceThicknessMapUv),b.push(_.sheenColorMapUv),b.push(_.sheenRoughnessMapUv),b.push(_.specularMapUv),b.push(_.specularColorMapUv),b.push(_.specularIntensityMapUv),b.push(_.transmissionMapUv),b.push(_.thicknessMapUv),b.push(_.combine),b.push(_.fogExp2),b.push(_.sizeAttenuation),b.push(_.morphTargetsCount),b.push(_.morphAttributeCount),b.push(_.numDirLights),b.push(_.numPointLights),b.push(_.numSpotLights),b.push(_.numSpotLightMaps),b.push(_.numHemiLights),b.push(_.numRectAreaLights),b.push(_.numDirLightShadows),b.push(_.numPointLightShadows),b.push(_.numSpotLightShadows),b.push(_.numSpotLightShadowsWithMaps),b.push(_.numLightProbes),b.push(_.shadowMapType),b.push(_.toneMapping),b.push(_.numClippingPlanes),b.push(_.numClipIntersection),b.push(_.depthPacking)}function x(b,_){o.disableAll(),_.supportsVertexTextures&&o.enable(0),_.instancing&&o.enable(1),_.instancingColor&&o.enable(2),_.instancingMorph&&o.enable(3),_.matcap&&o.enable(4),_.envMap&&o.enable(5),_.normalMapObjectSpace&&o.enable(6),_.normalMapTangentSpace&&o.enable(7),_.clearcoat&&o.enable(8),_.iridescence&&o.enable(9),_.alphaTest&&o.enable(10),_.vertexColors&&o.enable(11),_.vertexAlphas&&o.enable(12),_.vertexUv1s&&o.enable(13),_.vertexUv2s&&o.enable(14),_.vertexUv3s&&o.enable(15),_.vertexTangents&&o.enable(16),_.anisotropy&&o.enable(17),_.alphaHash&&o.enable(18),_.batching&&o.enable(19),_.dispersion&&o.enable(20),_.batchingColor&&o.enable(21),b.push(o.mask),o.disableAll(),_.fog&&o.enable(0),_.useFog&&o.enable(1),_.flatShading&&o.enable(2),_.logarithmicDepthBuffer&&o.enable(3),_.reverseDepthBuffer&&o.enable(4),_.skinning&&o.enable(5),_.morphTargets&&o.enable(6),_.morphNormals&&o.enable(7),_.morphColors&&o.enable(8),_.premultipliedAlpha&&o.enable(9),_.shadowMapEnabled&&o.enable(10),_.doubleSided&&o.enable(11),_.flipSided&&o.enable(12),_.useDepthPacking&&o.enable(13),_.dithering&&o.enable(14),_.transmission&&o.enable(15),_.sheen&&o.enable(16),_.opaque&&o.enable(17),_.pointsUvs&&o.enable(18),_.decodeVideoTexture&&o.enable(19),_.decodeVideoTextureEmissive&&o.enable(20),_.alphaToCoverage&&o.enable(21),b.push(o.mask)}function y(b){const _=g[b.type];let A;if(_){const B=hn[_];A=Tu.clone(B.uniforms)}else A=b.uniforms;return A}function T(b,_){let A;for(let B=0,N=h.length;B<N;B++){const V=h[B];if(V.cacheKey===_){A=V,++A.usedTimes;break}}return A===void 0&&(A=new im(s,_,b,r),h.push(A)),A}function S(b){if(--b.usedTimes===0){const _=h.indexOf(b);h[_]=h[h.length-1],h.pop(),b.destroy()}}function P(b){c.remove(b)}function D(){c.dispose()}return{getParameters:m,getProgramCacheKey:p,getUniforms:y,acquireProgram:T,releaseProgram:S,releaseShaderCache:P,programs:h,dispose:D}}function cm(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,c){s.get(a)[o]=c}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function lm(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.z!==t.z?s.z-t.z:s.id-t.id}function il(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function sl(){const s=[];let t=0;const e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(d,u,f,g,v,m){let p=s[t];return p===void 0?(p={id:d.id,object:d,geometry:u,material:f,groupOrder:g,renderOrder:d.renderOrder,z:v,group:m},s[t]=p):(p.id=d.id,p.object=d,p.geometry=u,p.material=f,p.groupOrder=g,p.renderOrder=d.renderOrder,p.z=v,p.group=m),t++,p}function o(d,u,f,g,v,m){const p=a(d,u,f,g,v,m);f.transmission>0?n.push(p):f.transparent===!0?i.push(p):e.push(p)}function c(d,u,f,g,v,m){const p=a(d,u,f,g,v,m);f.transmission>0?n.unshift(p):f.transparent===!0?i.unshift(p):e.unshift(p)}function l(d,u){e.length>1&&e.sort(d||lm),n.length>1&&n.sort(u||il),i.length>1&&i.sort(u||il)}function h(){for(let d=t,u=s.length;d<u;d++){const f=s[d];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:o,unshift:c,finish:h,sort:l}}function hm(){let s=new WeakMap;function t(n,i){const r=s.get(n);let a;return r===void 0?(a=new sl,s.set(n,[a])):i>=r.length?(a=new sl,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function um(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new Dt};break;case"SpotLight":e={position:new L,direction:new L,color:new Dt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new Dt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new Dt,groundColor:new Dt};break;case"RectAreaLight":e={color:new Dt,position:new L,halfWidth:new L,halfHeight:new L};break}return s[t.id]=e,e}}}function dm(){const s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Tt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}let fm=0;function pm(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function mm(s){const t=new um,e=dm(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new L);const i=new L,r=new se,a=new se;function o(l){let h=0,d=0,u=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let f=0,g=0,v=0,m=0,p=0,M=0,x=0,y=0,T=0,S=0,P=0;l.sort(pm);for(let b=0,_=l.length;b<_;b++){const A=l[b],B=A.color,N=A.intensity,V=A.distance,q=A.shadow&&A.shadow.map?A.shadow.map.texture:null;if(A.isAmbientLight)h+=B.r*N,d+=B.g*N,u+=B.b*N;else if(A.isLightProbe){for(let W=0;W<9;W++)n.probe[W].addScaledVector(A.sh.coefficients[W],N);P++}else if(A.isDirectionalLight){const W=t.get(A);if(W.color.copy(A.color).multiplyScalar(A.intensity),A.castShadow){const Z=A.shadow,Y=e.get(A);Y.shadowIntensity=Z.intensity,Y.shadowBias=Z.bias,Y.shadowNormalBias=Z.normalBias,Y.shadowRadius=Z.radius,Y.shadowMapSize=Z.mapSize,n.directionalShadow[f]=Y,n.directionalShadowMap[f]=q,n.directionalShadowMatrix[f]=A.shadow.matrix,M++}n.directional[f]=W,f++}else if(A.isSpotLight){const W=t.get(A);W.position.setFromMatrixPosition(A.matrixWorld),W.color.copy(B).multiplyScalar(N),W.distance=V,W.coneCos=Math.cos(A.angle),W.penumbraCos=Math.cos(A.angle*(1-A.penumbra)),W.decay=A.decay,n.spot[v]=W;const Z=A.shadow;if(A.map&&(n.spotLightMap[T]=A.map,T++,Z.updateMatrices(A),A.castShadow&&S++),n.spotLightMatrix[v]=Z.matrix,A.castShadow){const Y=e.get(A);Y.shadowIntensity=Z.intensity,Y.shadowBias=Z.bias,Y.shadowNormalBias=Z.normalBias,Y.shadowRadius=Z.radius,Y.shadowMapSize=Z.mapSize,n.spotShadow[v]=Y,n.spotShadowMap[v]=q,y++}v++}else if(A.isRectAreaLight){const W=t.get(A);W.color.copy(B).multiplyScalar(N),W.halfWidth.set(A.width*.5,0,0),W.halfHeight.set(0,A.height*.5,0),n.rectArea[m]=W,m++}else if(A.isPointLight){const W=t.get(A);if(W.color.copy(A.color).multiplyScalar(A.intensity),W.distance=A.distance,W.decay=A.decay,A.castShadow){const Z=A.shadow,Y=e.get(A);Y.shadowIntensity=Z.intensity,Y.shadowBias=Z.bias,Y.shadowNormalBias=Z.normalBias,Y.shadowRadius=Z.radius,Y.shadowMapSize=Z.mapSize,Y.shadowCameraNear=Z.camera.near,Y.shadowCameraFar=Z.camera.far,n.pointShadow[g]=Y,n.pointShadowMap[g]=q,n.pointShadowMatrix[g]=A.shadow.matrix,x++}n.point[g]=W,g++}else if(A.isHemisphereLight){const W=t.get(A);W.skyColor.copy(A.color).multiplyScalar(N),W.groundColor.copy(A.groundColor).multiplyScalar(N),n.hemi[p]=W,p++}}m>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=At.LTC_FLOAT_1,n.rectAreaLTC2=At.LTC_FLOAT_2):(n.rectAreaLTC1=At.LTC_HALF_1,n.rectAreaLTC2=At.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=d,n.ambient[2]=u;const D=n.hash;(D.directionalLength!==f||D.pointLength!==g||D.spotLength!==v||D.rectAreaLength!==m||D.hemiLength!==p||D.numDirectionalShadows!==M||D.numPointShadows!==x||D.numSpotShadows!==y||D.numSpotMaps!==T||D.numLightProbes!==P)&&(n.directional.length=f,n.spot.length=v,n.rectArea.length=m,n.point.length=g,n.hemi.length=p,n.directionalShadow.length=M,n.directionalShadowMap.length=M,n.pointShadow.length=x,n.pointShadowMap.length=x,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=M,n.pointShadowMatrix.length=x,n.spotLightMatrix.length=y+T-S,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=S,n.numLightProbes=P,D.directionalLength=f,D.pointLength=g,D.spotLength=v,D.rectAreaLength=m,D.hemiLength=p,D.numDirectionalShadows=M,D.numPointShadows=x,D.numSpotShadows=y,D.numSpotMaps=T,D.numLightProbes=P,n.version=fm++)}function c(l,h){let d=0,u=0,f=0,g=0,v=0;const m=h.matrixWorldInverse;for(let p=0,M=l.length;p<M;p++){const x=l[p];if(x.isDirectionalLight){const y=n.directional[d];y.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(m),d++}else if(x.isSpotLight){const y=n.spot[f];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(m),y.direction.setFromMatrixPosition(x.matrixWorld),i.setFromMatrixPosition(x.target.matrixWorld),y.direction.sub(i),y.direction.transformDirection(m),f++}else if(x.isRectAreaLight){const y=n.rectArea[g];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(m),a.identity(),r.copy(x.matrixWorld),r.premultiply(m),a.extractRotation(r),y.halfWidth.set(x.width*.5,0,0),y.halfHeight.set(0,x.height*.5,0),y.halfWidth.applyMatrix4(a),y.halfHeight.applyMatrix4(a),g++}else if(x.isPointLight){const y=n.point[u];y.position.setFromMatrixPosition(x.matrixWorld),y.position.applyMatrix4(m),u++}else if(x.isHemisphereLight){const y=n.hemi[v];y.direction.setFromMatrixPosition(x.matrixWorld),y.direction.transformDirection(m),v++}}}return{setup:o,setupView:c,state:n}}function rl(s){const t=new mm(s),e=[],n=[];function i(h){l.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function a(h){n.push(h)}function o(){t.setup(e)}function c(h){t.setupView(e,h)}const l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:i,state:l,setupLights:o,setupLightsView:c,pushLight:r,pushShadow:a}}function gm(s){let t=new WeakMap;function e(i,r=0){const a=t.get(i);let o;return a===void 0?(o=new rl(s),t.set(i,[o])):r>=a.length?(o=new rl(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}class vm extends ls{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=Ph,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class ym extends ls{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Mm=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,xm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function _m(s,t,e){let n=new qa;const i=new Tt,r=new Tt,a=new me,o=new vm({depthPacking:Dh}),c=new ym,l={},h=e.maxTextureSize,d={[In]:Oe,[Oe]:In,[be]:be},u=new Gn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Tt},radius:{value:4}},vertexShader:Mm,fragmentShader:xm}),f=u.clone();f.defines.HORIZONTAL_PASS=1;const g=new Ue;g.setAttribute("position",new re(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const v=new ae(g,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Io;let p=this.type;this.render=function(S,P,D){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||S.length===0)return;const b=s.getRenderTarget(),_=s.getActiveCubeFace(),A=s.getActiveMipmapLevel(),B=s.state;B.setBlending(Ln),B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);const N=p!==yn&&this.type===yn,V=p===yn&&this.type!==yn;for(let q=0,W=S.length;q<W;q++){const Z=S[q],Y=Z.shadow;if(Y===void 0){console.warn("THREE.WebGLShadowMap:",Z,"has no shadow.");continue}if(Y.autoUpdate===!1&&Y.needsUpdate===!1)continue;i.copy(Y.mapSize);const ct=Y.getFrameExtents();if(i.multiply(ct),r.copy(Y.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/ct.x),i.x=r.x*ct.x,Y.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/ct.y),i.y=r.y*ct.y,Y.mapSize.y=r.y)),Y.map===null||N===!0||V===!0){const F=this.type!==yn?{minFilter:He,magFilter:He}:{};Y.map!==null&&Y.map.dispose(),Y.map=new ei(i.x,i.y,F),Y.map.texture.name=Z.name+".shadowMap",Y.camera.updateProjectionMatrix()}s.setRenderTarget(Y.map),s.clear();const ft=Y.getViewportCount();for(let F=0;F<ft;F++){const $=Y.getViewport(F);a.set(r.x*$.x,r.y*$.y,r.x*$.z,r.y*$.w),B.viewport(a),Y.updateMatrices(Z,F),n=Y.getFrustum(),y(P,D,Y.camera,Z,this.type)}Y.isPointLightShadow!==!0&&this.type===yn&&M(Y,D),Y.needsUpdate=!1}p=this.type,m.needsUpdate=!1,s.setRenderTarget(b,_,A)};function M(S,P){const D=t.update(v);u.defines.VSM_SAMPLES!==S.blurSamples&&(u.defines.VSM_SAMPLES=S.blurSamples,f.defines.VSM_SAMPLES=S.blurSamples,u.needsUpdate=!0,f.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new ei(i.x,i.y)),u.uniforms.shadow_pass.value=S.map.texture,u.uniforms.resolution.value=S.mapSize,u.uniforms.radius.value=S.radius,s.setRenderTarget(S.mapPass),s.clear(),s.renderBufferDirect(P,null,D,u,v,null),f.uniforms.shadow_pass.value=S.mapPass.texture,f.uniforms.resolution.value=S.mapSize,f.uniforms.radius.value=S.radius,s.setRenderTarget(S.map),s.clear(),s.renderBufferDirect(P,null,D,f,v,null)}function x(S,P,D,b){let _=null;const A=D.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(A!==void 0)_=A;else if(_=D.isPointLight===!0?c:o,s.localClippingEnabled&&P.clipShadows===!0&&Array.isArray(P.clippingPlanes)&&P.clippingPlanes.length!==0||P.displacementMap&&P.displacementScale!==0||P.alphaMap&&P.alphaTest>0||P.map&&P.alphaTest>0){const B=_.uuid,N=P.uuid;let V=l[B];V===void 0&&(V={},l[B]=V);let q=V[N];q===void 0&&(q=_.clone(),V[N]=q,P.addEventListener("dispose",T)),_=q}if(_.visible=P.visible,_.wireframe=P.wireframe,b===yn?_.side=P.shadowSide!==null?P.shadowSide:P.side:_.side=P.shadowSide!==null?P.shadowSide:d[P.side],_.alphaMap=P.alphaMap,_.alphaTest=P.alphaTest,_.map=P.map,_.clipShadows=P.clipShadows,_.clippingPlanes=P.clippingPlanes,_.clipIntersection=P.clipIntersection,_.displacementMap=P.displacementMap,_.displacementScale=P.displacementScale,_.displacementBias=P.displacementBias,_.wireframeLinewidth=P.wireframeLinewidth,_.linewidth=P.linewidth,D.isPointLight===!0&&_.isMeshDistanceMaterial===!0){const B=s.properties.get(_);B.light=D}return _}function y(S,P,D,b,_){if(S.visible===!1)return;if(S.layers.test(P.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&_===yn)&&(!S.frustumCulled||n.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,S.matrixWorld);const N=t.update(S),V=S.material;if(Array.isArray(V)){const q=N.groups;for(let W=0,Z=q.length;W<Z;W++){const Y=q[W],ct=V[Y.materialIndex];if(ct&&ct.visible){const ft=x(S,ct,b,_);S.onBeforeShadow(s,S,P,D,N,ft,Y),s.renderBufferDirect(D,null,N,ft,S,Y),S.onAfterShadow(s,S,P,D,N,ft,Y)}}}else if(V.visible){const q=x(S,V,b,_);S.onBeforeShadow(s,S,P,D,N,q,null),s.renderBufferDirect(D,null,N,q,S,null),S.onAfterShadow(s,S,P,D,N,q,null)}}const B=S.children;for(let N=0,V=B.length;N<V;N++)y(B[N],P,D,b,_)}function T(S){S.target.removeEventListener("dispose",T);for(const D in l){const b=l[D],_=S.target.uuid;_ in b&&(b[_].dispose(),delete b[_])}}}const Sm={[Fr]:Nr,[Ur]:zr,[Br]:Vr,[vi]:Or,[Nr]:Fr,[zr]:Ur,[Vr]:Br,[Or]:vi};function Tm(s,t){function e(){let O=!1;const gt=new me;let et=null;const at=new me(0,0,0,0);return{setMask:function(Rt){et!==Rt&&!O&&(s.colorMask(Rt,Rt,Rt,Rt),et=Rt)},setLocked:function(Rt){O=Rt},setClear:function(Rt,Pt,Ht,he,Le){Le===!0&&(Rt*=he,Pt*=he,Ht*=he),gt.set(Rt,Pt,Ht,he),at.equals(gt)===!1&&(s.clearColor(Rt,Pt,Ht,he),at.copy(gt))},reset:function(){O=!1,et=null,at.set(-1,0,0,0)}}}function n(){let O=!1,gt=!1,et=null,at=null,Rt=null;return{setReversed:function(Pt){if(gt!==Pt){const Ht=t.get("EXT_clip_control");gt?Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.ZERO_TO_ONE_EXT):Ht.clipControlEXT(Ht.LOWER_LEFT_EXT,Ht.NEGATIVE_ONE_TO_ONE_EXT);const he=Rt;Rt=null,this.setClear(he)}gt=Pt},getReversed:function(){return gt},setTest:function(Pt){Pt?Q(s.DEPTH_TEST):rt(s.DEPTH_TEST)},setMask:function(Pt){et!==Pt&&!O&&(s.depthMask(Pt),et=Pt)},setFunc:function(Pt){if(gt&&(Pt=Sm[Pt]),at!==Pt){switch(Pt){case Fr:s.depthFunc(s.NEVER);break;case Nr:s.depthFunc(s.ALWAYS);break;case Ur:s.depthFunc(s.LESS);break;case vi:s.depthFunc(s.LEQUAL);break;case Br:s.depthFunc(s.EQUAL);break;case Or:s.depthFunc(s.GEQUAL);break;case zr:s.depthFunc(s.GREATER);break;case Vr:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}at=Pt}},setLocked:function(Pt){O=Pt},setClear:function(Pt){Rt!==Pt&&(gt&&(Pt=1-Pt),s.clearDepth(Pt),Rt=Pt)},reset:function(){O=!1,et=null,at=null,Rt=null,gt=!1}}}function i(){let O=!1,gt=null,et=null,at=null,Rt=null,Pt=null,Ht=null,he=null,Le=null;return{setTest:function(ne){O||(ne?Q(s.STENCIL_TEST):rt(s.STENCIL_TEST))},setMask:function(ne){gt!==ne&&!O&&(s.stencilMask(ne),gt=ne)},setFunc:function(ne,on,Pn){(et!==ne||at!==on||Rt!==Pn)&&(s.stencilFunc(ne,on,Pn),et=ne,at=on,Rt=Pn)},setOp:function(ne,on,Pn){(Pt!==ne||Ht!==on||he!==Pn)&&(s.stencilOp(ne,on,Pn),Pt=ne,Ht=on,he=Pn)},setLocked:function(ne){O=ne},setClear:function(ne){Le!==ne&&(s.clearStencil(ne),Le=ne)},reset:function(){O=!1,gt=null,et=null,at=null,Rt=null,Pt=null,Ht=null,he=null,Le=null}}}const r=new e,a=new n,o=new i,c=new WeakMap,l=new WeakMap;let h={},d={},u=new WeakMap,f=[],g=null,v=!1,m=null,p=null,M=null,x=null,y=null,T=null,S=null,P=new Dt(0,0,0),D=0,b=!1,_=null,A=null,B=null,N=null,V=null;const q=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let W=!1,Z=0;const Y=s.getParameter(s.VERSION);Y.indexOf("WebGL")!==-1?(Z=parseFloat(/^WebGL (\d)/.exec(Y)[1]),W=Z>=1):Y.indexOf("OpenGL ES")!==-1&&(Z=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),W=Z>=2);let ct=null,ft={};const F=s.getParameter(s.SCISSOR_BOX),$=s.getParameter(s.VIEWPORT),ut=new me().fromArray(F),U=new me().fromArray($);function z(O,gt,et,at){const Rt=new Uint8Array(4),Pt=s.createTexture();s.bindTexture(O,Pt),s.texParameteri(O,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(O,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Ht=0;Ht<et;Ht++)O===s.TEXTURE_3D||O===s.TEXTURE_2D_ARRAY?s.texImage3D(gt,0,s.RGBA,1,1,at,0,s.RGBA,s.UNSIGNED_BYTE,Rt):s.texImage2D(gt+Ht,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Rt);return Pt}const X={};X[s.TEXTURE_2D]=z(s.TEXTURE_2D,s.TEXTURE_2D,1),X[s.TEXTURE_CUBE_MAP]=z(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),X[s.TEXTURE_2D_ARRAY]=z(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),X[s.TEXTURE_3D]=z(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Q(s.DEPTH_TEST),a.setFunc(vi),nt(!1),mt(Do),Q(s.CULL_FACE),I(Ln);function Q(O){h[O]!==!0&&(s.enable(O),h[O]=!0)}function rt(O){h[O]!==!1&&(s.disable(O),h[O]=!1)}function dt(O,gt){return d[O]!==gt?(s.bindFramebuffer(O,gt),d[O]=gt,O===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=gt),O===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=gt),!0):!1}function xt(O,gt){let et=f,at=!1;if(O){et=u.get(gt),et===void 0&&(et=[],u.set(gt,et));const Rt=O.textures;if(et.length!==Rt.length||et[0]!==s.COLOR_ATTACHMENT0){for(let Pt=0,Ht=Rt.length;Pt<Ht;Pt++)et[Pt]=s.COLOR_ATTACHMENT0+Pt;et.length=Rt.length,at=!0}}else et[0]!==s.BACK&&(et[0]=s.BACK,at=!0);at&&s.drawBuffers(et)}function Ot(O){return g!==O?(s.useProgram(O),g=O,!0):!1}const it={[Kn]:s.FUNC_ADD,[sh]:s.FUNC_SUBTRACT,[rh]:s.FUNC_REVERSE_SUBTRACT};it[ah]=s.MIN,it[oh]=s.MAX;const lt={[ch]:s.ZERO,[lh]:s.ONE,[hh]:s.SRC_COLOR,[Ir]:s.SRC_ALPHA,[gh]:s.SRC_ALPHA_SATURATE,[ph]:s.DST_COLOR,[dh]:s.DST_ALPHA,[uh]:s.ONE_MINUS_SRC_COLOR,[Lr]:s.ONE_MINUS_SRC_ALPHA,[mh]:s.ONE_MINUS_DST_COLOR,[fh]:s.ONE_MINUS_DST_ALPHA,[vh]:s.CONSTANT_COLOR,[yh]:s.ONE_MINUS_CONSTANT_COLOR,[Mh]:s.CONSTANT_ALPHA,[xh]:s.ONE_MINUS_CONSTANT_ALPHA};function I(O,gt,et,at,Rt,Pt,Ht,he,Le,ne){if(O===Ln){v===!0&&(rt(s.BLEND),v=!1);return}if(v===!1&&(Q(s.BLEND),v=!0),O!==ih){if(O!==m||ne!==b){if((p!==Kn||y!==Kn)&&(s.blendEquation(s.FUNC_ADD),p=Kn,y=Kn),ne)switch(O){case gi:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Fo:s.blendFunc(s.ONE,s.ONE);break;case No:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Uo:s.blendFuncSeparate(s.ZERO,s.SRC_COLOR,s.ZERO,s.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}else switch(O){case gi:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Fo:s.blendFunc(s.SRC_ALPHA,s.ONE);break;case No:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Uo:s.blendFunc(s.ZERO,s.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",O);break}M=null,x=null,T=null,S=null,P.set(0,0,0),D=0,m=O,b=ne}return}Rt=Rt||gt,Pt=Pt||et,Ht=Ht||at,(gt!==p||Rt!==y)&&(s.blendEquationSeparate(it[gt],it[Rt]),p=gt,y=Rt),(et!==M||at!==x||Pt!==T||Ht!==S)&&(s.blendFuncSeparate(lt[et],lt[at],lt[Pt],lt[Ht]),M=et,x=at,T=Pt,S=Ht),(he.equals(P)===!1||Le!==D)&&(s.blendColor(he.r,he.g,he.b,Le),P.copy(he),D=Le),m=O,b=!1}function Et(O,gt){O.side===be?rt(s.CULL_FACE):Q(s.CULL_FACE);let et=O.side===Oe;gt&&(et=!et),nt(et),O.blending===gi&&O.transparent===!1?I(Ln):I(O.blending,O.blendEquation,O.blendSrc,O.blendDst,O.blendEquationAlpha,O.blendSrcAlpha,O.blendDstAlpha,O.blendColor,O.blendAlpha,O.premultipliedAlpha),a.setFunc(O.depthFunc),a.setTest(O.depthTest),a.setMask(O.depthWrite),r.setMask(O.colorWrite);const at=O.stencilWrite;o.setTest(at),at&&(o.setMask(O.stencilWriteMask),o.setFunc(O.stencilFunc,O.stencilRef,O.stencilFuncMask),o.setOp(O.stencilFail,O.stencilZFail,O.stencilZPass)),bt(O.polygonOffset,O.polygonOffsetFactor,O.polygonOffsetUnits),O.alphaToCoverage===!0?Q(s.SAMPLE_ALPHA_TO_COVERAGE):rt(s.SAMPLE_ALPHA_TO_COVERAGE)}function nt(O){_!==O&&(O?s.frontFace(s.CW):s.frontFace(s.CCW),_=O)}function mt(O){O!==eh?(Q(s.CULL_FACE),O!==A&&(O===Do?s.cullFace(s.BACK):O===nh?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):rt(s.CULL_FACE),A=O}function pt(O){O!==B&&(W&&s.lineWidth(O),B=O)}function bt(O,gt,et){O?(Q(s.POLYGON_OFFSET_FILL),(N!==gt||V!==et)&&(s.polygonOffset(gt,et),N=gt,V=et)):rt(s.POLYGON_OFFSET_FILL)}function vt(O){O?Q(s.SCISSOR_TEST):rt(s.SCISSOR_TEST)}function w(O){O===void 0&&(O=s.TEXTURE0+q-1),ct!==O&&(s.activeTexture(O),ct=O)}function E(O,gt,et){et===void 0&&(ct===null?et=s.TEXTURE0+q-1:et=ct);let at=ft[et];at===void 0&&(at={type:void 0,texture:void 0},ft[et]=at),(at.type!==O||at.texture!==gt)&&(ct!==et&&(s.activeTexture(et),ct=et),s.bindTexture(O,gt||X[O]),at.type=O,at.texture=gt)}function k(){const O=ft[ct];O!==void 0&&O.type!==void 0&&(s.bindTexture(O.type,null),O.type=void 0,O.texture=void 0)}function J(){try{s.compressedTexImage2D.apply(s,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function st(){try{s.compressedTexImage3D.apply(s,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function tt(){try{s.texSubImage2D.apply(s,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Ct(){try{s.texSubImage3D.apply(s,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function St(){try{s.compressedTexSubImage2D.apply(s,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function wt(){try{s.compressedTexSubImage3D.apply(s,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Xt(){try{s.texStorage2D.apply(s,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function ot(){try{s.texStorage3D.apply(s,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function _t(){try{s.texImage2D.apply(s,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Lt(){try{s.texImage3D.apply(s,arguments)}catch(O){console.error("THREE.WebGLState:",O)}}function Ft(O){ut.equals(O)===!1&&(s.scissor(O.x,O.y,O.z,O.w),ut.copy(O))}function yt(O){U.equals(O)===!1&&(s.viewport(O.x,O.y,O.z,O.w),U.copy(O))}function kt(O,gt){let et=l.get(gt);et===void 0&&(et=new WeakMap,l.set(gt,et));let at=et.get(O);at===void 0&&(at=s.getUniformBlockIndex(gt,O.name),et.set(O,at))}function zt(O,gt){const at=l.get(gt).get(O);c.get(gt)!==at&&(s.uniformBlockBinding(gt,at,O.__bindingPointIndex),c.set(gt,at))}function $t(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),h={},ct=null,ft={},d={},u=new WeakMap,f=[],g=null,v=!1,m=null,p=null,M=null,x=null,y=null,T=null,S=null,P=new Dt(0,0,0),D=0,b=!1,_=null,A=null,B=null,N=null,V=null,ut.set(0,0,s.canvas.width,s.canvas.height),U.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Q,disable:rt,bindFramebuffer:dt,drawBuffers:xt,useProgram:Ot,setBlending:I,setMaterial:Et,setFlipSided:nt,setCullFace:mt,setLineWidth:pt,setPolygonOffset:bt,setScissorTest:vt,activeTexture:w,bindTexture:E,unbindTexture:k,compressedTexImage2D:J,compressedTexImage3D:st,texImage2D:_t,texImage3D:Lt,updateUBOMapping:kt,uniformBlockBinding:zt,texStorage2D:Xt,texStorage3D:ot,texSubImage2D:tt,texSubImage3D:Ct,compressedTexSubImage2D:St,compressedTexSubImage3D:wt,scissor:Ft,viewport:yt,reset:$t}}function al(s,t,e,n){const i=bm(n);switch(e){case Ho:return s*t;case Xo:return s*t;case qo:return s*t*2;case Zr:return s*t/i.components*i.byteLength;case $r:return s*t/i.components*i.byteLength;case Yo:return s*t*2/i.components*i.byteLength;case jr:return s*t*2/i.components*i.byteLength;case Wo:return s*t*3/i.components*i.byteLength;case We:return s*t*4/i.components*i.byteLength;case Jr:return s*t*4/i.components*i.byteLength;case Ds:case Is:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Ls:case Fs:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Qr:case ea:return Math.max(s,16)*Math.max(t,8)/4;case Kr:case ta:return Math.max(s,8)*Math.max(t,8)/2;case na:case ia:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case sa:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ra:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case aa:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case oa:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case ca:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case la:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case ha:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case ua:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case da:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case fa:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case pa:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case ma:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case ga:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case va:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case ya:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case Ns:case Ma:case xa:return Math.ceil(s/4)*Math.ceil(t/4)*16;case Zo:case _a:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Sa:case Ta:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function bm(s){switch(s){case xn:case Vo:return{byteLength:1,components:1};case Qi:case ko:case ts:return{byteLength:2,components:1};case qr:case Yr:return{byteLength:2,components:4};case Qn:case Xr:case ln:return{byteLength:4,components:1};case Go:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${s}.`)}function Em(s,t,e,n,i,r,a){const o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Tt,h=new WeakMap;let d;const u=new WeakMap;let f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(w,E){return f?new OffscreenCanvas(w,E):Os("canvas")}function v(w,E,k){let J=1;const st=vt(w);if((st.width>k||st.height>k)&&(J=k/Math.max(st.width,st.height)),J<1)if(typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&w instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&w instanceof ImageBitmap||typeof VideoFrame<"u"&&w instanceof VideoFrame){const tt=Math.floor(J*st.width),Ct=Math.floor(J*st.height);d===void 0&&(d=g(tt,Ct));const St=E?g(tt,Ct):d;return St.width=tt,St.height=Ct,St.getContext("2d").drawImage(w,0,0,tt,Ct),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+st.width+"x"+st.height+") to ("+tt+"x"+Ct+")."),St}else return"data"in w&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+st.width+"x"+st.height+")."),w;return w}function m(w){return w.generateMipmaps}function p(w){s.generateMipmap(w)}function M(w){return w.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:w.isWebGL3DRenderTarget?s.TEXTURE_3D:w.isWebGLArrayRenderTarget||w.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function x(w,E,k,J,st=!1){if(w!==null){if(s[w]!==void 0)return s[w];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+w+"'")}let tt=E;if(E===s.RED&&(k===s.FLOAT&&(tt=s.R32F),k===s.HALF_FLOAT&&(tt=s.R16F),k===s.UNSIGNED_BYTE&&(tt=s.R8)),E===s.RED_INTEGER&&(k===s.UNSIGNED_BYTE&&(tt=s.R8UI),k===s.UNSIGNED_SHORT&&(tt=s.R16UI),k===s.UNSIGNED_INT&&(tt=s.R32UI),k===s.BYTE&&(tt=s.R8I),k===s.SHORT&&(tt=s.R16I),k===s.INT&&(tt=s.R32I)),E===s.RG&&(k===s.FLOAT&&(tt=s.RG32F),k===s.HALF_FLOAT&&(tt=s.RG16F),k===s.UNSIGNED_BYTE&&(tt=s.RG8)),E===s.RG_INTEGER&&(k===s.UNSIGNED_BYTE&&(tt=s.RG8UI),k===s.UNSIGNED_SHORT&&(tt=s.RG16UI),k===s.UNSIGNED_INT&&(tt=s.RG32UI),k===s.BYTE&&(tt=s.RG8I),k===s.SHORT&&(tt=s.RG16I),k===s.INT&&(tt=s.RG32I)),E===s.RGB_INTEGER&&(k===s.UNSIGNED_BYTE&&(tt=s.RGB8UI),k===s.UNSIGNED_SHORT&&(tt=s.RGB16UI),k===s.UNSIGNED_INT&&(tt=s.RGB32UI),k===s.BYTE&&(tt=s.RGB8I),k===s.SHORT&&(tt=s.RGB16I),k===s.INT&&(tt=s.RGB32I)),E===s.RGBA_INTEGER&&(k===s.UNSIGNED_BYTE&&(tt=s.RGBA8UI),k===s.UNSIGNED_SHORT&&(tt=s.RGBA16UI),k===s.UNSIGNED_INT&&(tt=s.RGBA32UI),k===s.BYTE&&(tt=s.RGBA8I),k===s.SHORT&&(tt=s.RGBA16I),k===s.INT&&(tt=s.RGBA32I)),E===s.RGB&&k===s.UNSIGNED_INT_5_9_9_9_REV&&(tt=s.RGB9_E5),E===s.RGBA){const Ct=st?Us:Jt.getTransfer(J);k===s.FLOAT&&(tt=s.RGBA32F),k===s.HALF_FLOAT&&(tt=s.RGBA16F),k===s.UNSIGNED_BYTE&&(tt=Ct===ie?s.SRGB8_ALPHA8:s.RGBA8),k===s.UNSIGNED_SHORT_4_4_4_4&&(tt=s.RGBA4),k===s.UNSIGNED_SHORT_5_5_5_1&&(tt=s.RGB5_A1)}return(tt===s.R16F||tt===s.R32F||tt===s.RG16F||tt===s.RG32F||tt===s.RGBA16F||tt===s.RGBA32F)&&t.get("EXT_color_buffer_float"),tt}function y(w,E){let k;return w?E===null||E===Qn||E===xi?k=s.DEPTH24_STENCIL8:E===ln?k=s.DEPTH32F_STENCIL8:E===Qi&&(k=s.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===Qn||E===xi?k=s.DEPTH_COMPONENT24:E===ln?k=s.DEPTH_COMPONENT32F:E===Qi&&(k=s.DEPTH_COMPONENT16),k}function T(w,E){return m(w)===!0||w.isFramebufferTexture&&w.minFilter!==He&&w.minFilter!==Ce?Math.log2(Math.max(E.width,E.height))+1:w.mipmaps!==void 0&&w.mipmaps.length>0?w.mipmaps.length:w.isCompressedTexture&&Array.isArray(w.image)?E.mipmaps.length:1}function S(w){const E=w.target;E.removeEventListener("dispose",S),D(E),E.isVideoTexture&&h.delete(E)}function P(w){const E=w.target;E.removeEventListener("dispose",P),_(E)}function D(w){const E=n.get(w);if(E.__webglInit===void 0)return;const k=w.source,J=u.get(k);if(J){const st=J[E.__cacheKey];st.usedTimes--,st.usedTimes===0&&b(w),Object.keys(J).length===0&&u.delete(k)}n.remove(w)}function b(w){const E=n.get(w);s.deleteTexture(E.__webglTexture);const k=w.source,J=u.get(k);delete J[E.__cacheKey],a.memory.textures--}function _(w){const E=n.get(w);if(w.depthTexture&&(w.depthTexture.dispose(),n.remove(w.depthTexture)),w.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(E.__webglFramebuffer[J]))for(let st=0;st<E.__webglFramebuffer[J].length;st++)s.deleteFramebuffer(E.__webglFramebuffer[J][st]);else s.deleteFramebuffer(E.__webglFramebuffer[J]);E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer[J])}else{if(Array.isArray(E.__webglFramebuffer))for(let J=0;J<E.__webglFramebuffer.length;J++)s.deleteFramebuffer(E.__webglFramebuffer[J]);else s.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&s.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&s.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let J=0;J<E.__webglColorRenderbuffer.length;J++)E.__webglColorRenderbuffer[J]&&s.deleteRenderbuffer(E.__webglColorRenderbuffer[J]);E.__webglDepthRenderbuffer&&s.deleteRenderbuffer(E.__webglDepthRenderbuffer)}const k=w.textures;for(let J=0,st=k.length;J<st;J++){const tt=n.get(k[J]);tt.__webglTexture&&(s.deleteTexture(tt.__webglTexture),a.memory.textures--),n.remove(k[J])}n.remove(w)}let A=0;function B(){A=0}function N(){const w=A;return w>=i.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+w+" texture units while this GPU supports only "+i.maxTextures),A+=1,w}function V(w){const E=[];return E.push(w.wrapS),E.push(w.wrapT),E.push(w.wrapR||0),E.push(w.magFilter),E.push(w.minFilter),E.push(w.anisotropy),E.push(w.internalFormat),E.push(w.format),E.push(w.type),E.push(w.generateMipmaps),E.push(w.premultiplyAlpha),E.push(w.flipY),E.push(w.unpackAlignment),E.push(w.colorSpace),E.join()}function q(w,E){const k=n.get(w);if(w.isVideoTexture&&pt(w),w.isRenderTargetTexture===!1&&w.version>0&&k.__version!==w.version){const J=w.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{U(k,w,E);return}}e.bindTexture(s.TEXTURE_2D,k.__webglTexture,s.TEXTURE0+E)}function W(w,E){const k=n.get(w);if(w.version>0&&k.__version!==w.version){U(k,w,E);return}e.bindTexture(s.TEXTURE_2D_ARRAY,k.__webglTexture,s.TEXTURE0+E)}function Z(w,E){const k=n.get(w);if(w.version>0&&k.__version!==w.version){U(k,w,E);return}e.bindTexture(s.TEXTURE_3D,k.__webglTexture,s.TEXTURE0+E)}function Y(w,E){const k=n.get(w);if(w.version>0&&k.__version!==w.version){z(k,w,E);return}e.bindTexture(s.TEXTURE_CUBE_MAP,k.__webglTexture,s.TEXTURE0+E)}const ct={[ce]:s.REPEAT,[xe]:s.CLAMP_TO_EDGE,[Hr]:s.MIRRORED_REPEAT},ft={[He]:s.NEAREST,[Rh]:s.NEAREST_MIPMAP_NEAREST,[Ps]:s.NEAREST_MIPMAP_LINEAR,[Ce]:s.LINEAR,[Wr]:s.LINEAR_MIPMAP_NEAREST,[Mn]:s.LINEAR_MIPMAP_LINEAR},F={[Lh]:s.NEVER,[zh]:s.ALWAYS,[Fh]:s.LESS,[Jo]:s.LEQUAL,[Nh]:s.EQUAL,[Oh]:s.GEQUAL,[Uh]:s.GREATER,[Bh]:s.NOTEQUAL};function $(w,E){if(E.type===ln&&t.has("OES_texture_float_linear")===!1&&(E.magFilter===Ce||E.magFilter===Wr||E.magFilter===Ps||E.magFilter===Mn||E.minFilter===Ce||E.minFilter===Wr||E.minFilter===Ps||E.minFilter===Mn)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(w,s.TEXTURE_WRAP_S,ct[E.wrapS]),s.texParameteri(w,s.TEXTURE_WRAP_T,ct[E.wrapT]),(w===s.TEXTURE_3D||w===s.TEXTURE_2D_ARRAY)&&s.texParameteri(w,s.TEXTURE_WRAP_R,ct[E.wrapR]),s.texParameteri(w,s.TEXTURE_MAG_FILTER,ft[E.magFilter]),s.texParameteri(w,s.TEXTURE_MIN_FILTER,ft[E.minFilter]),E.compareFunction&&(s.texParameteri(w,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(w,s.TEXTURE_COMPARE_FUNC,F[E.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===He||E.minFilter!==Ps&&E.minFilter!==Mn||E.type===ln&&t.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){const k=t.get("EXT_texture_filter_anisotropic");s.texParameterf(w,k.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,i.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function ut(w,E){let k=!1;w.__webglInit===void 0&&(w.__webglInit=!0,E.addEventListener("dispose",S));const J=E.source;let st=u.get(J);st===void 0&&(st={},u.set(J,st));const tt=V(E);if(tt!==w.__cacheKey){st[tt]===void 0&&(st[tt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,k=!0),st[tt].usedTimes++;const Ct=st[w.__cacheKey];Ct!==void 0&&(st[w.__cacheKey].usedTimes--,Ct.usedTimes===0&&b(E)),w.__cacheKey=tt,w.__webglTexture=st[tt].texture}return k}function U(w,E,k){let J=s.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(J=s.TEXTURE_2D_ARRAY),E.isData3DTexture&&(J=s.TEXTURE_3D);const st=ut(w,E),tt=E.source;e.bindTexture(J,w.__webglTexture,s.TEXTURE0+k);const Ct=n.get(tt);if(tt.version!==Ct.__version||st===!0){e.activeTexture(s.TEXTURE0+k);const St=Jt.getPrimaries(Jt.workingColorSpace),wt=E.colorSpace===Nn?null:Jt.getPrimaries(E.colorSpace),Xt=E.colorSpace===Nn||St===wt?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Xt);let ot=v(E.image,!1,i.maxTextureSize);ot=bt(E,ot);const _t=r.convert(E.format,E.colorSpace),Lt=r.convert(E.type);let Ft=x(E.internalFormat,_t,Lt,E.colorSpace,E.isVideoTexture);$(J,E);let yt;const kt=E.mipmaps,zt=E.isVideoTexture!==!0,$t=Ct.__version===void 0||st===!0,O=tt.dataReady,gt=T(E,ot);if(E.isDepthTexture)Ft=y(E.format===Si,E.type),$t&&(zt?e.texStorage2D(s.TEXTURE_2D,1,Ft,ot.width,ot.height):e.texImage2D(s.TEXTURE_2D,0,Ft,ot.width,ot.height,0,_t,Lt,null));else if(E.isDataTexture)if(kt.length>0){zt&&$t&&e.texStorage2D(s.TEXTURE_2D,gt,Ft,kt[0].width,kt[0].height);for(let et=0,at=kt.length;et<at;et++)yt=kt[et],zt?O&&e.texSubImage2D(s.TEXTURE_2D,et,0,0,yt.width,yt.height,_t,Lt,yt.data):e.texImage2D(s.TEXTURE_2D,et,Ft,yt.width,yt.height,0,_t,Lt,yt.data);E.generateMipmaps=!1}else zt?($t&&e.texStorage2D(s.TEXTURE_2D,gt,Ft,ot.width,ot.height),O&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ot.width,ot.height,_t,Lt,ot.data)):e.texImage2D(s.TEXTURE_2D,0,Ft,ot.width,ot.height,0,_t,Lt,ot.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){zt&&$t&&e.texStorage3D(s.TEXTURE_2D_ARRAY,gt,Ft,kt[0].width,kt[0].height,ot.depth);for(let et=0,at=kt.length;et<at;et++)if(yt=kt[et],E.format!==We)if(_t!==null)if(zt){if(O)if(E.layerUpdates.size>0){const Rt=al(yt.width,yt.height,E.format,E.type);for(const Pt of E.layerUpdates){const Ht=yt.data.subarray(Pt*Rt/yt.data.BYTES_PER_ELEMENT,(Pt+1)*Rt/yt.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,et,0,0,Pt,yt.width,yt.height,1,_t,Ht)}E.clearLayerUpdates()}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,et,0,0,0,yt.width,yt.height,ot.depth,_t,yt.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,et,Ft,yt.width,yt.height,ot.depth,0,yt.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else zt?O&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,et,0,0,0,yt.width,yt.height,ot.depth,_t,Lt,yt.data):e.texImage3D(s.TEXTURE_2D_ARRAY,et,Ft,yt.width,yt.height,ot.depth,0,_t,Lt,yt.data)}else{zt&&$t&&e.texStorage2D(s.TEXTURE_2D,gt,Ft,kt[0].width,kt[0].height);for(let et=0,at=kt.length;et<at;et++)yt=kt[et],E.format!==We?_t!==null?zt?O&&e.compressedTexSubImage2D(s.TEXTURE_2D,et,0,0,yt.width,yt.height,_t,yt.data):e.compressedTexImage2D(s.TEXTURE_2D,et,Ft,yt.width,yt.height,0,yt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):zt?O&&e.texSubImage2D(s.TEXTURE_2D,et,0,0,yt.width,yt.height,_t,Lt,yt.data):e.texImage2D(s.TEXTURE_2D,et,Ft,yt.width,yt.height,0,_t,Lt,yt.data)}else if(E.isDataArrayTexture)if(zt){if($t&&e.texStorage3D(s.TEXTURE_2D_ARRAY,gt,Ft,ot.width,ot.height,ot.depth),O)if(E.layerUpdates.size>0){const et=al(ot.width,ot.height,E.format,E.type);for(const at of E.layerUpdates){const Rt=ot.data.subarray(at*et/ot.data.BYTES_PER_ELEMENT,(at+1)*et/ot.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,at,ot.width,ot.height,1,_t,Lt,Rt)}E.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ot.width,ot.height,ot.depth,_t,Lt,ot.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,Ft,ot.width,ot.height,ot.depth,0,_t,Lt,ot.data);else if(E.isData3DTexture)zt?($t&&e.texStorage3D(s.TEXTURE_3D,gt,Ft,ot.width,ot.height,ot.depth),O&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ot.width,ot.height,ot.depth,_t,Lt,ot.data)):e.texImage3D(s.TEXTURE_3D,0,Ft,ot.width,ot.height,ot.depth,0,_t,Lt,ot.data);else if(E.isFramebufferTexture){if($t)if(zt)e.texStorage2D(s.TEXTURE_2D,gt,Ft,ot.width,ot.height);else{let et=ot.width,at=ot.height;for(let Rt=0;Rt<gt;Rt++)e.texImage2D(s.TEXTURE_2D,Rt,Ft,et,at,0,_t,Lt,null),et>>=1,at>>=1}}else if(kt.length>0){if(zt&&$t){const et=vt(kt[0]);e.texStorage2D(s.TEXTURE_2D,gt,Ft,et.width,et.height)}for(let et=0,at=kt.length;et<at;et++)yt=kt[et],zt?O&&e.texSubImage2D(s.TEXTURE_2D,et,0,0,_t,Lt,yt):e.texImage2D(s.TEXTURE_2D,et,Ft,_t,Lt,yt);E.generateMipmaps=!1}else if(zt){if($t){const et=vt(ot);e.texStorage2D(s.TEXTURE_2D,gt,Ft,et.width,et.height)}O&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,_t,Lt,ot)}else e.texImage2D(s.TEXTURE_2D,0,Ft,_t,Lt,ot);m(E)&&p(J),Ct.__version=tt.version,E.onUpdate&&E.onUpdate(E)}w.__version=E.version}function z(w,E,k){if(E.image.length!==6)return;const J=ut(w,E),st=E.source;e.bindTexture(s.TEXTURE_CUBE_MAP,w.__webglTexture,s.TEXTURE0+k);const tt=n.get(st);if(st.version!==tt.__version||J===!0){e.activeTexture(s.TEXTURE0+k);const Ct=Jt.getPrimaries(Jt.workingColorSpace),St=E.colorSpace===Nn?null:Jt.getPrimaries(E.colorSpace),wt=E.colorSpace===Nn||Ct===St?s.NONE:s.BROWSER_DEFAULT_WEBGL;s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,E.flipY),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),s.pixelStorei(s.UNPACK_ALIGNMENT,E.unpackAlignment),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,wt);const Xt=E.isCompressedTexture||E.image[0].isCompressedTexture,ot=E.image[0]&&E.image[0].isDataTexture,_t=[];for(let at=0;at<6;at++)!Xt&&!ot?_t[at]=v(E.image[at],!0,i.maxCubemapSize):_t[at]=ot?E.image[at].image:E.image[at],_t[at]=bt(E,_t[at]);const Lt=_t[0],Ft=r.convert(E.format,E.colorSpace),yt=r.convert(E.type),kt=x(E.internalFormat,Ft,yt,E.colorSpace),zt=E.isVideoTexture!==!0,$t=tt.__version===void 0||J===!0,O=st.dataReady;let gt=T(E,Lt);$(s.TEXTURE_CUBE_MAP,E);let et;if(Xt){zt&&$t&&e.texStorage2D(s.TEXTURE_CUBE_MAP,gt,kt,Lt.width,Lt.height);for(let at=0;at<6;at++){et=_t[at].mipmaps;for(let Rt=0;Rt<et.length;Rt++){const Pt=et[Rt];E.format!==We?Ft!==null?zt?O&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,Rt,0,0,Pt.width,Pt.height,Ft,Pt.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,Rt,kt,Pt.width,Pt.height,0,Pt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):zt?O&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,Rt,0,0,Pt.width,Pt.height,Ft,yt,Pt.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,Rt,kt,Pt.width,Pt.height,0,Ft,yt,Pt.data)}}}else{if(et=E.mipmaps,zt&&$t){et.length>0&&gt++;const at=vt(_t[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,gt,kt,at.width,at.height)}for(let at=0;at<6;at++)if(ot){zt?O&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,0,0,_t[at].width,_t[at].height,Ft,yt,_t[at].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,kt,_t[at].width,_t[at].height,0,Ft,yt,_t[at].data);for(let Rt=0;Rt<et.length;Rt++){const Ht=et[Rt].image[at].image;zt?O&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,Rt+1,0,0,Ht.width,Ht.height,Ft,yt,Ht.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,Rt+1,kt,Ht.width,Ht.height,0,Ft,yt,Ht.data)}}else{zt?O&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,0,0,Ft,yt,_t[at]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,0,kt,Ft,yt,_t[at]);for(let Rt=0;Rt<et.length;Rt++){const Pt=et[Rt];zt?O&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,Rt+1,0,0,Ft,yt,Pt.image[at]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+at,Rt+1,kt,Ft,yt,Pt.image[at])}}}m(E)&&p(s.TEXTURE_CUBE_MAP),tt.__version=st.version,E.onUpdate&&E.onUpdate(E)}w.__version=E.version}function X(w,E,k,J,st,tt){const Ct=r.convert(k.format,k.colorSpace),St=r.convert(k.type),wt=x(k.internalFormat,Ct,St,k.colorSpace),Xt=n.get(E),ot=n.get(k);if(ot.__renderTarget=E,!Xt.__hasExternalTextures){const _t=Math.max(1,E.width>>tt),Lt=Math.max(1,E.height>>tt);st===s.TEXTURE_3D||st===s.TEXTURE_2D_ARRAY?e.texImage3D(st,tt,wt,_t,Lt,E.depth,0,Ct,St,null):e.texImage2D(st,tt,wt,_t,Lt,0,Ct,St,null)}e.bindFramebuffer(s.FRAMEBUFFER,w),mt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,J,st,ot.__webglTexture,0,nt(E)):(st===s.TEXTURE_2D||st>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&st<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,J,st,ot.__webglTexture,tt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Q(w,E,k){if(s.bindRenderbuffer(s.RENDERBUFFER,w),E.depthBuffer){const J=E.depthTexture,st=J&&J.isDepthTexture?J.type:null,tt=y(E.stencilBuffer,st),Ct=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,St=nt(E);mt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,St,tt,E.width,E.height):k?s.renderbufferStorageMultisample(s.RENDERBUFFER,St,tt,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,tt,E.width,E.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Ct,s.RENDERBUFFER,w)}else{const J=E.textures;for(let st=0;st<J.length;st++){const tt=J[st],Ct=r.convert(tt.format,tt.colorSpace),St=r.convert(tt.type),wt=x(tt.internalFormat,Ct,St,tt.colorSpace),Xt=nt(E);k&&mt(E)===!1?s.renderbufferStorageMultisample(s.RENDERBUFFER,Xt,wt,E.width,E.height):mt(E)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Xt,wt,E.width,E.height):s.renderbufferStorage(s.RENDERBUFFER,wt,E.width,E.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function rt(w,E){if(E&&E.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(s.FRAMEBUFFER,w),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");const J=n.get(E.depthTexture);J.__renderTarget=E,(!J.__webglTexture||E.depthTexture.image.width!==E.width||E.depthTexture.image.height!==E.height)&&(E.depthTexture.image.width=E.width,E.depthTexture.image.height=E.height,E.depthTexture.needsUpdate=!0),q(E.depthTexture,0);const st=J.__webglTexture,tt=nt(E);if(E.depthTexture.format===_i)mt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,st,0,tt):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_ATTACHMENT,s.TEXTURE_2D,st,0);else if(E.depthTexture.format===Si)mt(E)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,st,0,tt):s.framebufferTexture2D(s.FRAMEBUFFER,s.DEPTH_STENCIL_ATTACHMENT,s.TEXTURE_2D,st,0);else throw new Error("Unknown depthTexture format")}function dt(w){const E=n.get(w),k=w.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==w.depthTexture){const J=w.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),J){const st=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,J.removeEventListener("dispose",st)};J.addEventListener("dispose",st),E.__depthDisposeCallback=st}E.__boundDepthTexture=J}if(w.depthTexture&&!E.__autoAllocateDepthBuffer){if(k)throw new Error("target.depthTexture not supported in Cube render targets");rt(E.__webglFramebuffer,w)}else if(k){E.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer[J]),E.__webglDepthbuffer[J]===void 0)E.__webglDepthbuffer[J]=s.createRenderbuffer(),Q(E.__webglDepthbuffer[J],w,!1);else{const st=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,tt=E.__webglDepthbuffer[J];s.bindRenderbuffer(s.RENDERBUFFER,tt),s.framebufferRenderbuffer(s.FRAMEBUFFER,st,s.RENDERBUFFER,tt)}}else if(e.bindFramebuffer(s.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=s.createRenderbuffer(),Q(E.__webglDepthbuffer,w,!1);else{const J=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,st=E.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,st),s.framebufferRenderbuffer(s.FRAMEBUFFER,J,s.RENDERBUFFER,st)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function xt(w,E,k){const J=n.get(w);E!==void 0&&X(J.__webglFramebuffer,w,w.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),k!==void 0&&dt(w)}function Ot(w){const E=w.texture,k=n.get(w),J=n.get(E);w.addEventListener("dispose",P);const st=w.textures,tt=w.isWebGLCubeRenderTarget===!0,Ct=st.length>1;if(Ct||(J.__webglTexture===void 0&&(J.__webglTexture=s.createTexture()),J.__version=E.version,a.memory.textures++),tt){k.__webglFramebuffer=[];for(let St=0;St<6;St++)if(E.mipmaps&&E.mipmaps.length>0){k.__webglFramebuffer[St]=[];for(let wt=0;wt<E.mipmaps.length;wt++)k.__webglFramebuffer[St][wt]=s.createFramebuffer()}else k.__webglFramebuffer[St]=s.createFramebuffer()}else{if(E.mipmaps&&E.mipmaps.length>0){k.__webglFramebuffer=[];for(let St=0;St<E.mipmaps.length;St++)k.__webglFramebuffer[St]=s.createFramebuffer()}else k.__webglFramebuffer=s.createFramebuffer();if(Ct)for(let St=0,wt=st.length;St<wt;St++){const Xt=n.get(st[St]);Xt.__webglTexture===void 0&&(Xt.__webglTexture=s.createTexture(),a.memory.textures++)}if(w.samples>0&&mt(w)===!1){k.__webglMultisampledFramebuffer=s.createFramebuffer(),k.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,k.__webglMultisampledFramebuffer);for(let St=0;St<st.length;St++){const wt=st[St];k.__webglColorRenderbuffer[St]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,k.__webglColorRenderbuffer[St]);const Xt=r.convert(wt.format,wt.colorSpace),ot=r.convert(wt.type),_t=x(wt.internalFormat,Xt,ot,wt.colorSpace,w.isXRRenderTarget===!0),Lt=nt(w);s.renderbufferStorageMultisample(s.RENDERBUFFER,Lt,_t,w.width,w.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+St,s.RENDERBUFFER,k.__webglColorRenderbuffer[St])}s.bindRenderbuffer(s.RENDERBUFFER,null),w.depthBuffer&&(k.__webglDepthRenderbuffer=s.createRenderbuffer(),Q(k.__webglDepthRenderbuffer,w,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(tt){e.bindTexture(s.TEXTURE_CUBE_MAP,J.__webglTexture),$(s.TEXTURE_CUBE_MAP,E);for(let St=0;St<6;St++)if(E.mipmaps&&E.mipmaps.length>0)for(let wt=0;wt<E.mipmaps.length;wt++)X(k.__webglFramebuffer[St][wt],w,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+St,wt);else X(k.__webglFramebuffer[St],w,E,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+St,0);m(E)&&p(s.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ct){for(let St=0,wt=st.length;St<wt;St++){const Xt=st[St],ot=n.get(Xt);e.bindTexture(s.TEXTURE_2D,ot.__webglTexture),$(s.TEXTURE_2D,Xt),X(k.__webglFramebuffer,w,Xt,s.COLOR_ATTACHMENT0+St,s.TEXTURE_2D,0),m(Xt)&&p(s.TEXTURE_2D)}e.unbindTexture()}else{let St=s.TEXTURE_2D;if((w.isWebGL3DRenderTarget||w.isWebGLArrayRenderTarget)&&(St=w.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(St,J.__webglTexture),$(St,E),E.mipmaps&&E.mipmaps.length>0)for(let wt=0;wt<E.mipmaps.length;wt++)X(k.__webglFramebuffer[wt],w,E,s.COLOR_ATTACHMENT0,St,wt);else X(k.__webglFramebuffer,w,E,s.COLOR_ATTACHMENT0,St,0);m(E)&&p(St),e.unbindTexture()}w.depthBuffer&&dt(w)}function it(w){const E=w.textures;for(let k=0,J=E.length;k<J;k++){const st=E[k];if(m(st)){const tt=M(w),Ct=n.get(st).__webglTexture;e.bindTexture(tt,Ct),p(tt),e.unbindTexture()}}}const lt=[],I=[];function Et(w){if(w.samples>0){if(mt(w)===!1){const E=w.textures,k=w.width,J=w.height;let st=s.COLOR_BUFFER_BIT;const tt=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Ct=n.get(w),St=E.length>1;if(St)for(let wt=0;wt<E.length;wt++)e.bindFramebuffer(s.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,Ct.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Ct.__webglFramebuffer);for(let wt=0;wt<E.length;wt++){if(w.resolveDepthBuffer&&(w.depthBuffer&&(st|=s.DEPTH_BUFFER_BIT),w.stencilBuffer&&w.resolveStencilBuffer&&(st|=s.STENCIL_BUFFER_BIT)),St){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Ct.__webglColorRenderbuffer[wt]);const Xt=n.get(E[wt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Xt,0)}s.blitFramebuffer(0,0,k,J,0,0,k,J,st,s.NEAREST),c===!0&&(lt.length=0,I.length=0,lt.push(s.COLOR_ATTACHMENT0+wt),w.depthBuffer&&w.resolveDepthBuffer===!1&&(lt.push(tt),I.push(tt),s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,I)),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,lt))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),St)for(let wt=0;wt<E.length;wt++){e.bindFramebuffer(s.FRAMEBUFFER,Ct.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.RENDERBUFFER,Ct.__webglColorRenderbuffer[wt]);const Xt=n.get(E[wt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,Ct.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+wt,s.TEXTURE_2D,Xt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,Ct.__webglMultisampledFramebuffer)}else if(w.depthBuffer&&w.resolveDepthBuffer===!1&&c){const E=w.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[E])}}}function nt(w){return Math.min(i.maxSamples,w.samples)}function mt(w){const E=n.get(w);return w.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function pt(w){const E=a.render.frame;h.get(w)!==E&&(h.set(w,E),w.update())}function bt(w,E){const k=w.colorSpace,J=w.format,st=w.type;return w.isCompressedTexture===!0||w.isVideoTexture===!0||k!==Ti&&k!==Nn&&(Jt.getTransfer(k)===ie?(J!==We||st!==xn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",k)),E}function vt(w){return typeof HTMLImageElement<"u"&&w instanceof HTMLImageElement?(l.width=w.naturalWidth||w.width,l.height=w.naturalHeight||w.height):typeof VideoFrame<"u"&&w instanceof VideoFrame?(l.width=w.displayWidth,l.height=w.displayHeight):(l.width=w.width,l.height=w.height),l}this.allocateTextureUnit=N,this.resetTextureUnits=B,this.setTexture2D=q,this.setTexture2DArray=W,this.setTexture3D=Z,this.setTextureCube=Y,this.rebindTextures=xt,this.setupRenderTarget=Ot,this.updateRenderTargetMipmap=it,this.updateMultisampleRenderTarget=Et,this.setupDepthRenderbuffer=dt,this.setupFrameBufferTexture=X,this.useMultisampledRTT=mt}function wm(s,t){function e(n,i=Nn){let r;const a=Jt.getTransfer(i);if(n===xn)return s.UNSIGNED_BYTE;if(n===qr)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Yr)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Go)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Vo)return s.BYTE;if(n===ko)return s.SHORT;if(n===Qi)return s.UNSIGNED_SHORT;if(n===Xr)return s.INT;if(n===Qn)return s.UNSIGNED_INT;if(n===ln)return s.FLOAT;if(n===ts)return s.HALF_FLOAT;if(n===Ho)return s.ALPHA;if(n===Wo)return s.RGB;if(n===We)return s.RGBA;if(n===Xo)return s.LUMINANCE;if(n===qo)return s.LUMINANCE_ALPHA;if(n===_i)return s.DEPTH_COMPONENT;if(n===Si)return s.DEPTH_STENCIL;if(n===Zr)return s.RED;if(n===$r)return s.RED_INTEGER;if(n===Yo)return s.RG;if(n===jr)return s.RG_INTEGER;if(n===Jr)return s.RGBA_INTEGER;if(n===Ds||n===Is||n===Ls||n===Fs)if(a===ie)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ds)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Is)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Ls)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Fs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ds)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Is)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Ls)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Fs)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Kr||n===Qr||n===ta||n===ea)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Kr)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Qr)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===ta)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===ea)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===na||n===ia||n===sa)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===na||n===ia)return a===ie?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===sa)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===ra||n===aa||n===oa||n===ca||n===la||n===ha||n===ua||n===da||n===fa||n===pa||n===ma||n===ga||n===va||n===ya)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ra)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===aa)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===oa)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===ca)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===la)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ha)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ua)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===da)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===fa)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===pa)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ma)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ga)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===va)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ya)return a===ie?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Ns||n===Ma||n===xa)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Ns)return a===ie?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Ma)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===xa)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Zo||n===_a||n===Sa||n===Ta)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Ns)return r.COMPRESSED_RED_RGTC1_EXT;if(n===_a)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Sa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ta)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===xi?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}class Am extends $e{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class un extends Ee{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Cm={type:"move"};class io{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new un,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new un,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new un,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null;const o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(const v of t.hand.values()){const m=e.getJointPose(v,n),p=this._getHandJoint(l,v);m!==null&&(p.matrix.fromArray(m.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=m.radius),p.visible=m!==null}const h=l.joints["index-finger-tip"],d=l.joints["thumb-tip"],u=h.position.distanceTo(d.position),f=.02,g=.005;l.inputState.pinching&&u>f+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=f-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Cm)))}return o!==null&&(o.visible=i!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new un;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}const Rm=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Pm=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`;class Dm{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){const i=new Pe,r=t.properties.get(i);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){const e=t.cameras[0].viewport,n=new Gn({vertexShader:Rm,fragmentShader:Pm,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ae(new Cn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}}class Im extends Ei{constructor(t,e){super();const n=this;let i=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,d=null,u=null,f=null,g=null;const v=new Dm,m=e.getContextAttributes();let p=null,M=null;const x=[],y=[],T=new Tt;let S=null;const P=new $e;P.viewport=new me;const D=new $e;D.viewport=new me;const b=[P,D],_=new Am;let A=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(U){let z=x[U];return z===void 0&&(z=new io,x[U]=z),z.getTargetRaySpace()},this.getControllerGrip=function(U){let z=x[U];return z===void 0&&(z=new io,x[U]=z),z.getGripSpace()},this.getHand=function(U){let z=x[U];return z===void 0&&(z=new io,x[U]=z),z.getHandSpace()};function N(U){const z=y.indexOf(U.inputSource);if(z===-1)return;const X=x[z];X!==void 0&&(X.update(U.inputSource,U.frame,l||a),X.dispatchEvent({type:U.type,data:U.inputSource}))}function V(){i.removeEventListener("select",N),i.removeEventListener("selectstart",N),i.removeEventListener("selectend",N),i.removeEventListener("squeeze",N),i.removeEventListener("squeezestart",N),i.removeEventListener("squeezeend",N),i.removeEventListener("end",V),i.removeEventListener("inputsourceschange",q);for(let U=0;U<x.length;U++){const z=y[U];z!==null&&(y[U]=null,x[U].disconnect(z))}A=null,B=null,v.reset(),t.setRenderTarget(p),f=null,u=null,d=null,i=null,M=null,ut.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(U){r=U,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(U){o=U,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(U){l=U},this.getBaseLayer=function(){return u!==null?u:f},this.getBinding=function(){return d},this.getFrame=function(){return g},this.getSession=function(){return i},this.setSession=async function(U){if(i=U,i!==null){if(p=t.getRenderTarget(),i.addEventListener("select",N),i.addEventListener("selectstart",N),i.addEventListener("selectend",N),i.addEventListener("squeeze",N),i.addEventListener("squeezestart",N),i.addEventListener("squeezeend",N),i.addEventListener("end",V),i.addEventListener("inputsourceschange",q),m.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(T),i.renderState.layers===void 0){const z={antialias:m.antialias,alpha:!0,depth:m.depth,stencil:m.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,e,z),i.updateRenderState({baseLayer:f}),t.setPixelRatio(1),t.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new ei(f.framebufferWidth,f.framebufferHeight,{format:We,type:xn,colorSpace:t.outputColorSpace,stencilBuffer:m.stencil})}else{let z=null,X=null,Q=null;m.depth&&(Q=m.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,z=m.stencil?Si:_i,X=m.stencil?xi:Qn);const rt={colorFormat:e.RGBA8,depthFormat:Q,scaleFactor:r};d=new XRWebGLBinding(i,e),u=d.createProjectionLayer(rt),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),M=new ei(u.textureWidth,u.textureHeight,{format:We,type:xn,depthTexture:new Oc(u.textureWidth,u.textureHeight,X,void 0,void 0,void 0,void 0,void 0,void 0,z),stencilBuffer:m.stencil,colorSpace:t.outputColorSpace,samples:m.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await i.requestReferenceSpace(o),ut.setContext(i),ut.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return v.getDepthTexture()};function q(U){for(let z=0;z<U.removed.length;z++){const X=U.removed[z],Q=y.indexOf(X);Q>=0&&(y[Q]=null,x[Q].disconnect(X))}for(let z=0;z<U.added.length;z++){const X=U.added[z];let Q=y.indexOf(X);if(Q===-1){for(let dt=0;dt<x.length;dt++)if(dt>=y.length){y.push(X),Q=dt;break}else if(y[dt]===null){y[dt]=X,Q=dt;break}if(Q===-1)break}const rt=x[Q];rt&&rt.connect(X)}}const W=new L,Z=new L;function Y(U,z,X){W.setFromMatrixPosition(z.matrixWorld),Z.setFromMatrixPosition(X.matrixWorld);const Q=W.distanceTo(Z),rt=z.projectionMatrix.elements,dt=X.projectionMatrix.elements,xt=rt[14]/(rt[10]-1),Ot=rt[14]/(rt[10]+1),it=(rt[9]+1)/rt[5],lt=(rt[9]-1)/rt[5],I=(rt[8]-1)/rt[0],Et=(dt[8]+1)/dt[0],nt=xt*I,mt=xt*Et,pt=Q/(-I+Et),bt=pt*-I;if(z.matrixWorld.decompose(U.position,U.quaternion,U.scale),U.translateX(bt),U.translateZ(pt),U.matrixWorld.compose(U.position,U.quaternion,U.scale),U.matrixWorldInverse.copy(U.matrixWorld).invert(),rt[10]===-1)U.projectionMatrix.copy(z.projectionMatrix),U.projectionMatrixInverse.copy(z.projectionMatrixInverse);else{const vt=xt+pt,w=Ot+pt,E=nt-bt,k=mt+(Q-bt),J=it*Ot/w*vt,st=lt*Ot/w*vt;U.projectionMatrix.makePerspective(E,k,J,st,vt,w),U.projectionMatrixInverse.copy(U.projectionMatrix).invert()}}function ct(U,z){z===null?U.matrixWorld.copy(U.matrix):U.matrixWorld.multiplyMatrices(z.matrixWorld,U.matrix),U.matrixWorldInverse.copy(U.matrixWorld).invert()}this.updateCamera=function(U){if(i===null)return;let z=U.near,X=U.far;v.texture!==null&&(v.depthNear>0&&(z=v.depthNear),v.depthFar>0&&(X=v.depthFar)),_.near=D.near=P.near=z,_.far=D.far=P.far=X,(A!==_.near||B!==_.far)&&(i.updateRenderState({depthNear:_.near,depthFar:_.far}),A=_.near,B=_.far),P.layers.mask=U.layers.mask|2,D.layers.mask=U.layers.mask|4,_.layers.mask=P.layers.mask|D.layers.mask;const Q=U.parent,rt=_.cameras;ct(_,Q);for(let dt=0;dt<rt.length;dt++)ct(rt[dt],Q);rt.length===2?Y(_,P,D):_.projectionMatrix.copy(P.projectionMatrix),ft(U,_,Q)};function ft(U,z,X){X===null?U.matrix.copy(z.matrixWorld):(U.matrix.copy(X.matrixWorld),U.matrix.invert(),U.matrix.multiply(z.matrixWorld)),U.matrix.decompose(U.position,U.quaternion,U.scale),U.updateMatrixWorld(!0),U.projectionMatrix.copy(z.projectionMatrix),U.projectionMatrixInverse.copy(z.projectionMatrixInverse),U.isPerspectiveCamera&&(U.fov=ns*2*Math.atan(1/U.projectionMatrix.elements[5]),U.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(u===null&&f===null))return c},this.setFoveation=function(U){c=U,u!==null&&(u.fixedFoveation=U),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=U)},this.hasDepthSensing=function(){return v.texture!==null},this.getDepthSensingMesh=function(){return v.getMesh(_)};let F=null;function $(U,z){if(h=z.getViewerPose(l||a),g=z,h!==null){const X=h.views;f!==null&&(t.setRenderTargetFramebuffer(M,f.framebuffer),t.setRenderTarget(M));let Q=!1;X.length!==_.cameras.length&&(_.cameras.length=0,Q=!0);for(let dt=0;dt<X.length;dt++){const xt=X[dt];let Ot=null;if(f!==null)Ot=f.getViewport(xt);else{const lt=d.getViewSubImage(u,xt);Ot=lt.viewport,dt===0&&(t.setRenderTargetTextures(M,lt.colorTexture,u.ignoreDepthValues?void 0:lt.depthStencilTexture),t.setRenderTarget(M))}let it=b[dt];it===void 0&&(it=new $e,it.layers.enable(dt),it.viewport=new me,b[dt]=it),it.matrix.fromArray(xt.transform.matrix),it.matrix.decompose(it.position,it.quaternion,it.scale),it.projectionMatrix.fromArray(xt.projectionMatrix),it.projectionMatrixInverse.copy(it.projectionMatrix).invert(),it.viewport.set(Ot.x,Ot.y,Ot.width,Ot.height),dt===0&&(_.matrix.copy(it.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),Q===!0&&_.cameras.push(it)}const rt=i.enabledFeatures;if(rt&&rt.includes("depth-sensing")){const dt=d.getDepthInformation(X[0]);dt&&dt.isValid&&dt.texture&&v.init(t,dt,i.renderState)}}for(let X=0;X<x.length;X++){const Q=y[X],rt=x[X];Q!==null&&rt!==void 0&&rt.update(Q,z,l||a)}F&&F(U,z),z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:z}),g=null}const ut=new Dc;ut.setAnimationLoop($),this.setAnimationLoop=function(U){F=U},this.dispose=function(){}}}const hi=new ge,Lm=new se;function Fm(s,t){function e(m,p){m.matrixAutoUpdate===!0&&m.updateMatrix(),p.value.copy(m.matrix)}function n(m,p){p.color.getRGB(m.fogColor.value,wc(s)),p.isFog?(m.fogNear.value=p.near,m.fogFar.value=p.far):p.isFogExp2&&(m.fogDensity.value=p.density)}function i(m,p,M,x,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(m,p):p.isMeshToonMaterial?(r(m,p),d(m,p)):p.isMeshPhongMaterial?(r(m,p),h(m,p)):p.isMeshStandardMaterial?(r(m,p),u(m,p),p.isMeshPhysicalMaterial&&f(m,p,y)):p.isMeshMatcapMaterial?(r(m,p),g(m,p)):p.isMeshDepthMaterial?r(m,p):p.isMeshDistanceMaterial?(r(m,p),v(m,p)):p.isMeshNormalMaterial?r(m,p):p.isLineBasicMaterial?(a(m,p),p.isLineDashedMaterial&&o(m,p)):p.isPointsMaterial?c(m,p,M,x):p.isSpriteMaterial?l(m,p):p.isShadowMaterial?(m.color.value.copy(p.color),m.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(m,p){m.opacity.value=p.opacity,p.color&&m.diffuse.value.copy(p.color),p.emissive&&m.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.bumpMap&&(m.bumpMap.value=p.bumpMap,e(p.bumpMap,m.bumpMapTransform),m.bumpScale.value=p.bumpScale,p.side===Oe&&(m.bumpScale.value*=-1)),p.normalMap&&(m.normalMap.value=p.normalMap,e(p.normalMap,m.normalMapTransform),m.normalScale.value.copy(p.normalScale),p.side===Oe&&m.normalScale.value.negate()),p.displacementMap&&(m.displacementMap.value=p.displacementMap,e(p.displacementMap,m.displacementMapTransform),m.displacementScale.value=p.displacementScale,m.displacementBias.value=p.displacementBias),p.emissiveMap&&(m.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,m.emissiveMapTransform)),p.specularMap&&(m.specularMap.value=p.specularMap,e(p.specularMap,m.specularMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest);const M=t.get(p),x=M.envMap,y=M.envMapRotation;x&&(m.envMap.value=x,hi.copy(y),hi.x*=-1,hi.y*=-1,hi.z*=-1,x.isCubeTexture&&x.isRenderTargetTexture===!1&&(hi.y*=-1,hi.z*=-1),m.envMapRotation.value.setFromMatrix4(Lm.makeRotationFromEuler(hi)),m.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=p.reflectivity,m.ior.value=p.ior,m.refractionRatio.value=p.refractionRatio),p.lightMap&&(m.lightMap.value=p.lightMap,m.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,m.lightMapTransform)),p.aoMap&&(m.aoMap.value=p.aoMap,m.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,m.aoMapTransform))}function a(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform))}function o(m,p){m.dashSize.value=p.dashSize,m.totalSize.value=p.dashSize+p.gapSize,m.scale.value=p.scale}function c(m,p,M,x){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.size.value=p.size*M,m.scale.value=x*.5,p.map&&(m.map.value=p.map,e(p.map,m.uvTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function l(m,p){m.diffuse.value.copy(p.color),m.opacity.value=p.opacity,m.rotation.value=p.rotation,p.map&&(m.map.value=p.map,e(p.map,m.mapTransform)),p.alphaMap&&(m.alphaMap.value=p.alphaMap,e(p.alphaMap,m.alphaMapTransform)),p.alphaTest>0&&(m.alphaTest.value=p.alphaTest)}function h(m,p){m.specular.value.copy(p.specular),m.shininess.value=Math.max(p.shininess,1e-4)}function d(m,p){p.gradientMap&&(m.gradientMap.value=p.gradientMap)}function u(m,p){m.metalness.value=p.metalness,p.metalnessMap&&(m.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,m.metalnessMapTransform)),m.roughness.value=p.roughness,p.roughnessMap&&(m.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,m.roughnessMapTransform)),p.envMap&&(m.envMapIntensity.value=p.envMapIntensity)}function f(m,p,M){m.ior.value=p.ior,p.sheen>0&&(m.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),m.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(m.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,m.sheenColorMapTransform)),p.sheenRoughnessMap&&(m.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,m.sheenRoughnessMapTransform))),p.clearcoat>0&&(m.clearcoat.value=p.clearcoat,m.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(m.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,m.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(m.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===Oe&&m.clearcoatNormalScale.value.negate())),p.dispersion>0&&(m.dispersion.value=p.dispersion),p.iridescence>0&&(m.iridescence.value=p.iridescence,m.iridescenceIOR.value=p.iridescenceIOR,m.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(m.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,m.iridescenceMapTransform)),p.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),p.transmission>0&&(m.transmission.value=p.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),p.transmissionMap&&(m.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,m.transmissionMapTransform)),m.thickness.value=p.thickness,p.thicknessMap&&(m.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=p.attenuationDistance,m.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(m.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(m.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=p.specularIntensity,m.specularColor.value.copy(p.specularColor),p.specularColorMap&&(m.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,m.specularColorMapTransform)),p.specularIntensityMap&&(m.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,m.specularIntensityMapTransform))}function g(m,p){p.matcap&&(m.matcap.value=p.matcap)}function v(m,p){const M=t.get(p).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function Nm(s,t,e,n){let i={},r={},a=[];const o=s.getParameter(s.MAX_UNIFORM_BUFFER_BINDINGS);function c(M,x){const y=x.program;n.uniformBlockBinding(M,y)}function l(M,x){let y=i[M.id];y===void 0&&(g(M),y=h(M),i[M.id]=y,M.addEventListener("dispose",m));const T=x.program;n.updateUBOMapping(M,T);const S=t.render.frame;r[M.id]!==S&&(u(M),r[M.id]=S)}function h(M){const x=d();M.__bindingPointIndex=x;const y=s.createBuffer(),T=M.__size,S=M.usage;return s.bindBuffer(s.UNIFORM_BUFFER,y),s.bufferData(s.UNIFORM_BUFFER,T,S),s.bindBuffer(s.UNIFORM_BUFFER,null),s.bindBufferBase(s.UNIFORM_BUFFER,x,y),y}function d(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function u(M){const x=i[M.id],y=M.uniforms,T=M.__cache;s.bindBuffer(s.UNIFORM_BUFFER,x);for(let S=0,P=y.length;S<P;S++){const D=Array.isArray(y[S])?y[S]:[y[S]];for(let b=0,_=D.length;b<_;b++){const A=D[b];if(f(A,S,b,T)===!0){const B=A.__offset,N=Array.isArray(A.value)?A.value:[A.value];let V=0;for(let q=0;q<N.length;q++){const W=N[q],Z=v(W);typeof W=="number"||typeof W=="boolean"?(A.__data[0]=W,s.bufferSubData(s.UNIFORM_BUFFER,B+V,A.__data)):W.isMatrix3?(A.__data[0]=W.elements[0],A.__data[1]=W.elements[1],A.__data[2]=W.elements[2],A.__data[3]=0,A.__data[4]=W.elements[3],A.__data[5]=W.elements[4],A.__data[6]=W.elements[5],A.__data[7]=0,A.__data[8]=W.elements[6],A.__data[9]=W.elements[7],A.__data[10]=W.elements[8],A.__data[11]=0):(W.toArray(A.__data,V),V+=Z.storage/Float32Array.BYTES_PER_ELEMENT)}s.bufferSubData(s.UNIFORM_BUFFER,B,A.__data)}}}s.bindBuffer(s.UNIFORM_BUFFER,null)}function f(M,x,y,T){const S=M.value,P=x+"_"+y;if(T[P]===void 0)return typeof S=="number"||typeof S=="boolean"?T[P]=S:T[P]=S.clone(),!0;{const D=T[P];if(typeof S=="number"||typeof S=="boolean"){if(D!==S)return T[P]=S,!0}else if(D.equals(S)===!1)return D.copy(S),!0}return!1}function g(M){const x=M.uniforms;let y=0;const T=16;for(let P=0,D=x.length;P<D;P++){const b=Array.isArray(x[P])?x[P]:[x[P]];for(let _=0,A=b.length;_<A;_++){const B=b[_],N=Array.isArray(B.value)?B.value:[B.value];for(let V=0,q=N.length;V<q;V++){const W=N[V],Z=v(W),Y=y%T,ct=Y%Z.boundary,ft=Y+ct;y+=ct,ft!==0&&T-ft<Z.storage&&(y+=T-ft),B.__data=new Float32Array(Z.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=y,y+=Z.storage}}}const S=y%T;return S>0&&(y+=T-S),M.__size=y,M.__cache={},this}function v(M){const x={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(x.boundary=4,x.storage=4):M.isVector2?(x.boundary=8,x.storage=8):M.isVector3||M.isColor?(x.boundary=16,x.storage=12):M.isVector4?(x.boundary=16,x.storage=16):M.isMatrix3?(x.boundary=48,x.storage=48):M.isMatrix4?(x.boundary=64,x.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),x}function m(M){const x=M.target;x.removeEventListener("dispose",m);const y=a.indexOf(x.__bindingPointIndex);a.splice(y,1),s.deleteBuffer(i[x.id]),delete i[x.id],delete r[x.id]}function p(){for(const M in i)s.deleteBuffer(i[M]);a=[],i={},r={}}return{bind:c,update:l,dispose:p}}class Um{constructor(t={}){const{canvas:e=iu(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1,reverseDepthBuffer:u=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;const g=new Uint32Array(4),v=new Int32Array(4);let m=null,p=null;const M=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=le,this.toneMapping=Fn,this.toneMappingExposure=1;const y=this;let T=!1,S=0,P=0,D=null,b=-1,_=null;const A=new me,B=new me;let N=null;const V=new Dt(0);let q=0,W=e.width,Z=e.height,Y=1,ct=null,ft=null;const F=new me(0,0,W,Z),$=new me(0,0,W,Z);let ut=!1;const U=new qa;let z=!1,X=!1;const Q=new se,rt=new se,dt=new L,xt=new me,Ot={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};let it=!1;function lt(){return D===null?Y:1}let I=n;function Et(R,G){return e.getContext(R,G)}try{const R={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Dr}`),e.addEventListener("webglcontextlost",at,!1),e.addEventListener("webglcontextrestored",Rt,!1),e.addEventListener("webglcontextcreationerror",Pt,!1),I===null){const G="webgl2";if(I=Et(G,R),I===null)throw Et(G)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}let nt,mt,pt,bt,vt,w,E,k,J,st,tt,Ct,St,wt,Xt,ot,_t,Lt,Ft,yt,kt,zt,$t,O;function gt(){nt=new kf(I),nt.init(),zt=new wm(I,nt),mt=new Nf(I,nt,t,zt),pt=new Tm(I,nt),mt.reverseDepthBuffer&&u&&pt.buffers.depth.setReversed(!0),bt=new Wf(I),vt=new cm,w=new Em(I,nt,pt,vt,mt,zt,bt),E=new Bf(y),k=new Vf(y),J=new Pu(I),$t=new Lf(I,J),st=new Gf(I,J,bt,$t),tt=new qf(I,st,J,bt),Ft=new Xf(I,mt,w),ot=new Uf(vt),Ct=new om(y,E,k,nt,mt,$t,ot),St=new Fm(y,vt),wt=new hm,Xt=new gm(nt),Lt=new If(y,E,k,pt,tt,f,c),_t=new _m(y,tt,mt),O=new Nm(I,bt,mt,pt),yt=new Ff(I,nt,bt),kt=new Hf(I,nt,bt),bt.programs=Ct.programs,y.capabilities=mt,y.extensions=nt,y.properties=vt,y.renderLists=wt,y.shadowMap=_t,y.state=pt,y.info=bt}gt();const et=new Im(y,I);this.xr=et,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){const R=nt.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){const R=nt.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(R){R!==void 0&&(Y=R,this.setSize(W,Z,!1))},this.getSize=function(R){return R.set(W,Z)},this.setSize=function(R,G,j=!0){if(et.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}W=R,Z=G,e.width=Math.floor(R*Y),e.height=Math.floor(G*Y),j===!0&&(e.style.width=R+"px",e.style.height=G+"px"),this.setViewport(0,0,R,G)},this.getDrawingBufferSize=function(R){return R.set(W*Y,Z*Y).floor()},this.setDrawingBufferSize=function(R,G,j){W=R,Z=G,Y=j,e.width=Math.floor(R*j),e.height=Math.floor(G*j),this.setViewport(0,0,R,G)},this.getCurrentViewport=function(R){return R.copy(A)},this.getViewport=function(R){return R.copy(F)},this.setViewport=function(R,G,j,K){R.isVector4?F.set(R.x,R.y,R.z,R.w):F.set(R,G,j,K),pt.viewport(A.copy(F).multiplyScalar(Y).round())},this.getScissor=function(R){return R.copy($)},this.setScissor=function(R,G,j,K){R.isVector4?$.set(R.x,R.y,R.z,R.w):$.set(R,G,j,K),pt.scissor(B.copy($).multiplyScalar(Y).round())},this.getScissorTest=function(){return ut},this.setScissorTest=function(R){pt.setScissorTest(ut=R)},this.setOpaqueSort=function(R){ct=R},this.setTransparentSort=function(R){ft=R},this.getClearColor=function(R){return R.copy(Lt.getClearColor())},this.setClearColor=function(){Lt.setClearColor.apply(Lt,arguments)},this.getClearAlpha=function(){return Lt.getClearAlpha()},this.setClearAlpha=function(){Lt.setClearAlpha.apply(Lt,arguments)},this.clear=function(R=!0,G=!0,j=!0){let K=0;if(R){let H=!1;if(D!==null){const Mt=D.texture.format;H=Mt===Jr||Mt===jr||Mt===$r}if(H){const Mt=D.texture.type,It=Mt===xn||Mt===Qn||Mt===Qi||Mt===xi||Mt===qr||Mt===Yr,Nt=Lt.getClearColor(),Ut=Lt.getClearAlpha(),Wt=Nt.r,Yt=Nt.g,Bt=Nt.b;It?(g[0]=Wt,g[1]=Yt,g[2]=Bt,g[3]=Ut,I.clearBufferuiv(I.COLOR,0,g)):(v[0]=Wt,v[1]=Yt,v[2]=Bt,v[3]=Ut,I.clearBufferiv(I.COLOR,0,v))}else K|=I.COLOR_BUFFER_BIT}G&&(K|=I.DEPTH_BUFFER_BIT),j&&(K|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),I.clear(K)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",at,!1),e.removeEventListener("webglcontextrestored",Rt,!1),e.removeEventListener("webglcontextcreationerror",Pt,!1),wt.dispose(),Xt.dispose(),vt.dispose(),E.dispose(),k.dispose(),tt.dispose(),$t.dispose(),O.dispose(),Ct.dispose(),et.dispose(),et.removeEventListener("sessionstart",ql),et.removeEventListener("sessionend",Yl),mi.stop()};function at(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function Rt(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;const R=bt.autoReset,G=_t.enabled,j=_t.autoUpdate,K=_t.needsUpdate,H=_t.type;gt(),bt.autoReset=R,_t.enabled=G,_t.autoUpdate=j,_t.needsUpdate=K,_t.type=H}function Pt(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function Ht(R){const G=R.target;G.removeEventListener("dispose",Ht),he(G)}function he(R){Le(R),vt.remove(R)}function Le(R){const G=vt.get(R).programs;G!==void 0&&(G.forEach(function(j){Ct.releaseProgram(j)}),R.isShaderMaterial&&Ct.releaseShaderCache(R))}this.renderBufferDirect=function(R,G,j,K,H,Mt){G===null&&(G=Ot);const It=H.isMesh&&H.matrixWorld.determinant()<0,Nt=yg(R,G,j,K,H);pt.setMaterial(K,It);let Ut=j.index,Wt=1;if(K.wireframe===!0){if(Ut=st.getWireframeAttribute(j),Ut===void 0)return;Wt=2}const Yt=j.drawRange,Bt=j.attributes.position;let Qt=Yt.start*Wt,ue=(Yt.start+Yt.count)*Wt;Mt!==null&&(Qt=Math.max(Qt,Mt.start*Wt),ue=Math.min(ue,(Mt.start+Mt.count)*Wt)),Ut!==null?(Qt=Math.max(Qt,0),ue=Math.min(ue,Ut.count)):Bt!=null&&(Qt=Math.max(Qt,0),ue=Math.min(ue,Bt.count));const de=ue-Qt;if(de<0||de===1/0)return;$t.setup(H,K,Nt,j,Ut);let ke,te=yt;if(Ut!==null&&(ke=J.get(Ut),te=kt,te.setIndex(ke)),H.isMesh)K.wireframe===!0?(pt.setLineWidth(K.wireframeLinewidth*lt()),te.setMode(I.LINES)):te.setMode(I.TRIANGLES);else if(H.isLine){let Vt=K.linewidth;Vt===void 0&&(Vt=1),pt.setLineWidth(Vt*lt()),H.isLineSegments?te.setMode(I.LINES):H.isLineLoop?te.setMode(I.LINE_LOOP):te.setMode(I.LINE_STRIP)}else H.isPoints?te.setMode(I.POINTS):H.isSprite&&te.setMode(I.TRIANGLES);if(H.isBatchedMesh)if(H._multiDrawInstances!==null)te.renderMultiDrawInstances(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount,H._multiDrawInstances);else if(nt.get("WEBGL_multi_draw"))te.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{const Vt=H._multiDrawStarts,Dn=H._multiDrawCounts,ee=H._multiDrawCount,cn=Ut?J.get(Ut).bytesPerElement:1,Ki=vt.get(K).currentProgram.getUniforms();for(let Ye=0;Ye<ee;Ye++)Ki.setValue(I,"_gl_DrawID",Ye),te.render(Vt[Ye]/cn,Dn[Ye])}else if(H.isInstancedMesh)te.renderInstances(Qt,de,H.count);else if(j.isInstancedBufferGeometry){const Vt=j._maxInstanceCount!==void 0?j._maxInstanceCount:1/0,Dn=Math.min(j.instanceCount,Vt);te.renderInstances(Qt,de,Dn)}else te.render(Qt,de)};function ne(R,G,j){R.transparent===!0&&R.side===be&&R.forceSinglePass===!1?(R.side=Oe,R.needsUpdate=!0,Rr(R,G,j),R.side=In,R.needsUpdate=!0,Rr(R,G,j),R.side=be):Rr(R,G,j)}this.compile=function(R,G,j=null){j===null&&(j=R),p=Xt.get(j),p.init(G),x.push(p),j.traverseVisible(function(H){H.isLight&&H.layers.test(G.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),R!==j&&R.traverseVisible(function(H){H.isLight&&H.layers.test(G.layers)&&(p.pushLight(H),H.castShadow&&p.pushShadow(H))}),p.setupLights();const K=new Set;return R.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;const Mt=H.material;if(Mt)if(Array.isArray(Mt))for(let It=0;It<Mt.length;It++){const Nt=Mt[It];ne(Nt,j,H),K.add(Nt)}else ne(Mt,j,H),K.add(Mt)}),x.pop(),p=null,K},this.compileAsync=function(R,G,j=null){const K=this.compile(R,G,j);return new Promise(H=>{function Mt(){if(K.forEach(function(It){vt.get(It).currentProgram.isReady()&&K.delete(It)}),K.size===0){H(R);return}setTimeout(Mt,10)}nt.get("KHR_parallel_shader_compile")!==null?Mt():setTimeout(Mt,10)})};let on=null;function Pn(R){on&&on(R)}function ql(){mi.stop()}function Yl(){mi.start()}const mi=new Dc;mi.setAnimationLoop(Pn),typeof self<"u"&&mi.setContext(self),this.setAnimationLoop=function(R){on=R,et.setAnimationLoop(R),R===null?mi.stop():mi.start()},et.addEventListener("sessionstart",ql),et.addEventListener("sessionend",Yl),this.render=function(R,G){if(G!==void 0&&G.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),G.parent===null&&G.matrixWorldAutoUpdate===!0&&G.updateMatrixWorld(),et.enabled===!0&&et.isPresenting===!0&&(et.cameraAutoUpdate===!0&&et.updateCamera(G),G=et.getCamera()),R.isScene===!0&&R.onBeforeRender(y,R,G,D),p=Xt.get(R,x.length),p.init(G),x.push(p),rt.multiplyMatrices(G.projectionMatrix,G.matrixWorldInverse),U.setFromProjectionMatrix(rt),X=this.localClippingEnabled,z=ot.init(this.clippingPlanes,X),m=wt.get(R,M.length),m.init(),M.push(m),et.enabled===!0&&et.isPresenting===!0){const Mt=y.xr.getDepthSensingMesh();Mt!==null&&Po(Mt,G,-1/0,y.sortObjects)}Po(R,G,0,y.sortObjects),m.finish(),y.sortObjects===!0&&m.sort(ct,ft),it=et.enabled===!1||et.isPresenting===!1||et.hasDepthSensing()===!1,it&&Lt.addToRenderList(m,R),this.info.render.frame++,z===!0&&ot.beginShadows();const j=p.state.shadowsArray;_t.render(j,R,G),z===!0&&ot.endShadows(),this.info.autoReset===!0&&this.info.reset();const K=m.opaque,H=m.transmissive;if(p.setupLights(),G.isArrayCamera){const Mt=G.cameras;if(H.length>0)for(let It=0,Nt=Mt.length;It<Nt;It++){const Ut=Mt[It];$l(K,H,R,Ut)}it&&Lt.render(R);for(let It=0,Nt=Mt.length;It<Nt;It++){const Ut=Mt[It];Zl(m,R,Ut,Ut.viewport)}}else H.length>0&&$l(K,H,R,G),it&&Lt.render(R),Zl(m,R,G);D!==null&&(w.updateMultisampleRenderTarget(D),w.updateRenderTargetMipmap(D)),R.isScene===!0&&R.onAfterRender(y,R,G),$t.resetDefaultState(),b=-1,_=null,x.pop(),x.length>0?(p=x[x.length-1],z===!0&&ot.setGlobalState(y.clippingPlanes,p.state.camera)):p=null,M.pop(),M.length>0?m=M[M.length-1]:m=null};function Po(R,G,j,K){if(R.visible===!1)return;if(R.layers.test(G.layers)){if(R.isGroup)j=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(G);else if(R.isLight)p.pushLight(R),R.castShadow&&p.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||U.intersectsSprite(R)){K&&xt.setFromMatrixPosition(R.matrixWorld).applyMatrix4(rt);const It=tt.update(R),Nt=R.material;Nt.visible&&m.push(R,It,Nt,j,xt.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||U.intersectsObject(R))){const It=tt.update(R),Nt=R.material;if(K&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),xt.copy(R.boundingSphere.center)):(It.boundingSphere===null&&It.computeBoundingSphere(),xt.copy(It.boundingSphere.center)),xt.applyMatrix4(R.matrixWorld).applyMatrix4(rt)),Array.isArray(Nt)){const Ut=It.groups;for(let Wt=0,Yt=Ut.length;Wt<Yt;Wt++){const Bt=Ut[Wt],Qt=Nt[Bt.materialIndex];Qt&&Qt.visible&&m.push(R,It,Qt,j,xt.z,Bt)}}else Nt.visible&&m.push(R,It,Nt,j,xt.z,null)}}const Mt=R.children;for(let It=0,Nt=Mt.length;It<Nt;It++)Po(Mt[It],G,j,K)}function Zl(R,G,j,K){const H=R.opaque,Mt=R.transmissive,It=R.transparent;p.setupLightsView(j),z===!0&&ot.setGlobalState(y.clippingPlanes,j),K&&pt.viewport(A.copy(K)),H.length>0&&Cr(H,G,j),Mt.length>0&&Cr(Mt,G,j),It.length>0&&Cr(It,G,j),pt.buffers.depth.setTest(!0),pt.buffers.depth.setMask(!0),pt.buffers.color.setMask(!0),pt.setPolygonOffset(!1)}function $l(R,G,j,K){if((j.isScene===!0?j.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[K.id]===void 0&&(p.state.transmissionRenderTarget[K.id]=new ei(1,1,{generateMipmaps:!0,type:nt.has("EXT_color_buffer_half_float")||nt.has("EXT_color_buffer_float")?ts:xn,minFilter:Mn,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Jt.workingColorSpace}));const Mt=p.state.transmissionRenderTarget[K.id],It=K.viewport||A;Mt.setSize(It.z,It.w);const Nt=y.getRenderTarget();y.setRenderTarget(Mt),y.getClearColor(V),q=y.getClearAlpha(),q<1&&y.setClearColor(16777215,.5),y.clear(),it&&Lt.render(j);const Ut=y.toneMapping;y.toneMapping=Fn;const Wt=K.viewport;if(K.viewport!==void 0&&(K.viewport=void 0),p.setupLightsView(K),z===!0&&ot.setGlobalState(y.clippingPlanes,K),Cr(R,j,K),w.updateMultisampleRenderTarget(Mt),w.updateRenderTargetMipmap(Mt),nt.has("WEBGL_multisampled_render_to_texture")===!1){let Yt=!1;for(let Bt=0,Qt=G.length;Bt<Qt;Bt++){const ue=G[Bt],de=ue.object,ke=ue.geometry,te=ue.material,Vt=ue.group;if(te.side===be&&de.layers.test(K.layers)){const Dn=te.side;te.side=Oe,te.needsUpdate=!0,jl(de,j,K,ke,te,Vt),te.side=Dn,te.needsUpdate=!0,Yt=!0}}Yt===!0&&(w.updateMultisampleRenderTarget(Mt),w.updateRenderTargetMipmap(Mt))}y.setRenderTarget(Nt),y.setClearColor(V,q),Wt!==void 0&&(K.viewport=Wt),y.toneMapping=Ut}function Cr(R,G,j){const K=G.isScene===!0?G.overrideMaterial:null;for(let H=0,Mt=R.length;H<Mt;H++){const It=R[H],Nt=It.object,Ut=It.geometry,Wt=K===null?It.material:K,Yt=It.group;Nt.layers.test(j.layers)&&jl(Nt,G,j,Ut,Wt,Yt)}}function jl(R,G,j,K,H,Mt){R.onBeforeRender(y,G,j,K,H,Mt),R.modelViewMatrix.multiplyMatrices(j.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),H.onBeforeRender(y,G,j,K,R,Mt),H.transparent===!0&&H.side===be&&H.forceSinglePass===!1?(H.side=Oe,H.needsUpdate=!0,y.renderBufferDirect(j,G,K,H,R,Mt),H.side=In,H.needsUpdate=!0,y.renderBufferDirect(j,G,K,H,R,Mt),H.side=be):y.renderBufferDirect(j,G,K,H,R,Mt),R.onAfterRender(y,G,j,K,H,Mt)}function Rr(R,G,j){G.isScene!==!0&&(G=Ot);const K=vt.get(R),H=p.state.lights,Mt=p.state.shadowsArray,It=H.state.version,Nt=Ct.getParameters(R,H.state,Mt,G,j),Ut=Ct.getProgramCacheKey(Nt);let Wt=K.programs;K.environment=R.isMeshStandardMaterial?G.environment:null,K.fog=G.fog,K.envMap=(R.isMeshStandardMaterial?k:E).get(R.envMap||K.environment),K.envMapRotation=K.environment!==null&&R.envMap===null?G.environmentRotation:R.envMapRotation,Wt===void 0&&(R.addEventListener("dispose",Ht),Wt=new Map,K.programs=Wt);let Yt=Wt.get(Ut);if(Yt!==void 0){if(K.currentProgram===Yt&&K.lightsStateVersion===It)return Kl(R,Nt),Yt}else Nt.uniforms=Ct.getUniforms(R),R.onBeforeCompile(Nt,y),Yt=Ct.acquireProgram(Nt,Ut),Wt.set(Ut,Yt),K.uniforms=Nt.uniforms;const Bt=K.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(Bt.clippingPlanes=ot.uniform),Kl(R,Nt),K.needsLights=xg(R),K.lightsStateVersion=It,K.needsLights&&(Bt.ambientLightColor.value=H.state.ambient,Bt.lightProbe.value=H.state.probe,Bt.directionalLights.value=H.state.directional,Bt.directionalLightShadows.value=H.state.directionalShadow,Bt.spotLights.value=H.state.spot,Bt.spotLightShadows.value=H.state.spotShadow,Bt.rectAreaLights.value=H.state.rectArea,Bt.ltc_1.value=H.state.rectAreaLTC1,Bt.ltc_2.value=H.state.rectAreaLTC2,Bt.pointLights.value=H.state.point,Bt.pointLightShadows.value=H.state.pointShadow,Bt.hemisphereLights.value=H.state.hemi,Bt.directionalShadowMap.value=H.state.directionalShadowMap,Bt.directionalShadowMatrix.value=H.state.directionalShadowMatrix,Bt.spotShadowMap.value=H.state.spotShadowMap,Bt.spotLightMatrix.value=H.state.spotLightMatrix,Bt.spotLightMap.value=H.state.spotLightMap,Bt.pointShadowMap.value=H.state.pointShadowMap,Bt.pointShadowMatrix.value=H.state.pointShadowMatrix),K.currentProgram=Yt,K.uniformsList=null,Yt}function Jl(R){if(R.uniformsList===null){const G=R.currentProgram.getUniforms();R.uniformsList=rr.seqWithValue(G.seq,R.uniforms)}return R.uniformsList}function Kl(R,G){const j=vt.get(R);j.outputColorSpace=G.outputColorSpace,j.batching=G.batching,j.batchingColor=G.batchingColor,j.instancing=G.instancing,j.instancingColor=G.instancingColor,j.instancingMorph=G.instancingMorph,j.skinning=G.skinning,j.morphTargets=G.morphTargets,j.morphNormals=G.morphNormals,j.morphColors=G.morphColors,j.morphTargetsCount=G.morphTargetsCount,j.numClippingPlanes=G.numClippingPlanes,j.numIntersection=G.numClipIntersection,j.vertexAlphas=G.vertexAlphas,j.vertexTangents=G.vertexTangents,j.toneMapping=G.toneMapping}function yg(R,G,j,K,H){G.isScene!==!0&&(G=Ot),w.resetTextureUnits();const Mt=G.fog,It=K.isMeshStandardMaterial?G.environment:null,Nt=D===null?y.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:Ti,Ut=(K.isMeshStandardMaterial?k:E).get(K.envMap||It),Wt=K.vertexColors===!0&&!!j.attributes.color&&j.attributes.color.itemSize===4,Yt=!!j.attributes.tangent&&(!!K.normalMap||K.anisotropy>0),Bt=!!j.morphAttributes.position,Qt=!!j.morphAttributes.normal,ue=!!j.morphAttributes.color;let de=Fn;K.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(de=y.toneMapping);const ke=j.morphAttributes.position||j.morphAttributes.normal||j.morphAttributes.color,te=ke!==void 0?ke.length:0,Vt=vt.get(K),Dn=p.state.lights;if(z===!0&&(X===!0||R!==_)){const je=R===_&&K.id===b;ot.setState(K,R,je)}let ee=!1;K.version===Vt.__version?(Vt.needsLights&&Vt.lightsStateVersion!==Dn.state.version||Vt.outputColorSpace!==Nt||H.isBatchedMesh&&Vt.batching===!1||!H.isBatchedMesh&&Vt.batching===!0||H.isBatchedMesh&&Vt.batchingColor===!0&&H.colorTexture===null||H.isBatchedMesh&&Vt.batchingColor===!1&&H.colorTexture!==null||H.isInstancedMesh&&Vt.instancing===!1||!H.isInstancedMesh&&Vt.instancing===!0||H.isSkinnedMesh&&Vt.skinning===!1||!H.isSkinnedMesh&&Vt.skinning===!0||H.isInstancedMesh&&Vt.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Vt.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Vt.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Vt.instancingMorph===!1&&H.morphTexture!==null||Vt.envMap!==Ut||K.fog===!0&&Vt.fog!==Mt||Vt.numClippingPlanes!==void 0&&(Vt.numClippingPlanes!==ot.numPlanes||Vt.numIntersection!==ot.numIntersection)||Vt.vertexAlphas!==Wt||Vt.vertexTangents!==Yt||Vt.morphTargets!==Bt||Vt.morphNormals!==Qt||Vt.morphColors!==ue||Vt.toneMapping!==de||Vt.morphTargetsCount!==te)&&(ee=!0):(ee=!0,Vt.__version=K.version);let cn=Vt.currentProgram;ee===!0&&(cn=Rr(K,G,H));let Ki=!1,Ye=!1,As=!1;const fe=cn.getUniforms(),mn=Vt.uniforms;if(pt.useProgram(cn.program)&&(Ki=!0,Ye=!0,As=!0),K.id!==b&&(b=K.id,Ye=!0),Ki||_!==R){pt.buffers.depth.getReversed()?(Q.copy(R.projectionMatrix),ru(Q),au(Q),fe.setValue(I,"projectionMatrix",Q)):fe.setValue(I,"projectionMatrix",R.projectionMatrix),fe.setValue(I,"viewMatrix",R.matrixWorldInverse);const jn=fe.map.cameraPosition;jn!==void 0&&jn.setValue(I,dt.setFromMatrixPosition(R.matrixWorld)),mt.logarithmicDepthBuffer&&fe.setValue(I,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(K.isMeshPhongMaterial||K.isMeshToonMaterial||K.isMeshLambertMaterial||K.isMeshBasicMaterial||K.isMeshStandardMaterial||K.isShaderMaterial)&&fe.setValue(I,"isOrthographic",R.isOrthographicCamera===!0),_!==R&&(_=R,Ye=!0,As=!0)}if(H.isSkinnedMesh){fe.setOptional(I,H,"bindMatrix"),fe.setOptional(I,H,"bindMatrixInverse");const je=H.skeleton;je&&(je.boneTexture===null&&je.computeBoneTexture(),fe.setValue(I,"boneTexture",je.boneTexture,w))}H.isBatchedMesh&&(fe.setOptional(I,H,"batchingTexture"),fe.setValue(I,"batchingTexture",H._matricesTexture,w),fe.setOptional(I,H,"batchingIdTexture"),fe.setValue(I,"batchingIdTexture",H._indirectTexture,w),fe.setOptional(I,H,"batchingColorTexture"),H._colorsTexture!==null&&fe.setValue(I,"batchingColorTexture",H._colorsTexture,w));const Cs=j.morphAttributes;if((Cs.position!==void 0||Cs.normal!==void 0||Cs.color!==void 0)&&Ft.update(H,j,cn),(Ye||Vt.receiveShadow!==H.receiveShadow)&&(Vt.receiveShadow=H.receiveShadow,fe.setValue(I,"receiveShadow",H.receiveShadow)),K.isMeshGouraudMaterial&&K.envMap!==null&&(mn.envMap.value=Ut,mn.flipEnvMap.value=Ut.isCubeTexture&&Ut.isRenderTargetTexture===!1?-1:1),K.isMeshStandardMaterial&&K.envMap===null&&G.environment!==null&&(mn.envMapIntensity.value=G.environmentIntensity),Ye&&(fe.setValue(I,"toneMappingExposure",y.toneMappingExposure),Vt.needsLights&&Mg(mn,As),Mt&&K.fog===!0&&St.refreshFogUniforms(mn,Mt),St.refreshMaterialUniforms(mn,K,Y,Z,p.state.transmissionRenderTarget[R.id]),rr.upload(I,Jl(Vt),mn,w)),K.isShaderMaterial&&K.uniformsNeedUpdate===!0&&(rr.upload(I,Jl(Vt),mn,w),K.uniformsNeedUpdate=!1),K.isSpriteMaterial&&fe.setValue(I,"center",H.center),fe.setValue(I,"modelViewMatrix",H.modelViewMatrix),fe.setValue(I,"normalMatrix",H.normalMatrix),fe.setValue(I,"modelMatrix",H.matrixWorld),K.isShaderMaterial||K.isRawShaderMaterial){const je=K.uniformsGroups;for(let jn=0,Jn=je.length;jn<Jn;jn++){const Ql=je[jn];O.update(Ql,cn),O.bind(Ql,cn)}}return cn}function Mg(R,G){R.ambientLightColor.needsUpdate=G,R.lightProbe.needsUpdate=G,R.directionalLights.needsUpdate=G,R.directionalLightShadows.needsUpdate=G,R.pointLights.needsUpdate=G,R.pointLightShadows.needsUpdate=G,R.spotLights.needsUpdate=G,R.spotLightShadows.needsUpdate=G,R.rectAreaLights.needsUpdate=G,R.hemisphereLights.needsUpdate=G}function xg(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return S},this.getActiveMipmapLevel=function(){return P},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(R,G,j){vt.get(R.texture).__webglTexture=G,vt.get(R.depthTexture).__webglTexture=j;const K=vt.get(R);K.__hasExternalTextures=!0,K.__autoAllocateDepthBuffer=j===void 0,K.__autoAllocateDepthBuffer||nt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),K.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(R,G){const j=vt.get(R);j.__webglFramebuffer=G,j.__useDefaultFramebuffer=G===void 0},this.setRenderTarget=function(R,G=0,j=0){D=R,S=G,P=j;let K=!0,H=null,Mt=!1,It=!1;if(R){const Ut=vt.get(R);if(Ut.__useDefaultFramebuffer!==void 0)pt.bindFramebuffer(I.FRAMEBUFFER,null),K=!1;else if(Ut.__webglFramebuffer===void 0)w.setupRenderTarget(R);else if(Ut.__hasExternalTextures)w.rebindTextures(R,vt.get(R.texture).__webglTexture,vt.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){const Bt=R.depthTexture;if(Ut.__boundDepthTexture!==Bt){if(Bt!==null&&vt.has(Bt)&&(R.width!==Bt.image.width||R.height!==Bt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");w.setupDepthRenderbuffer(R)}}const Wt=R.texture;(Wt.isData3DTexture||Wt.isDataArrayTexture||Wt.isCompressedArrayTexture)&&(It=!0);const Yt=vt.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Yt[G])?H=Yt[G][j]:H=Yt[G],Mt=!0):R.samples>0&&w.useMultisampledRTT(R)===!1?H=vt.get(R).__webglMultisampledFramebuffer:Array.isArray(Yt)?H=Yt[j]:H=Yt,A.copy(R.viewport),B.copy(R.scissor),N=R.scissorTest}else A.copy(F).multiplyScalar(Y).floor(),B.copy($).multiplyScalar(Y).floor(),N=ut;if(pt.bindFramebuffer(I.FRAMEBUFFER,H)&&K&&pt.drawBuffers(R,H),pt.viewport(A),pt.scissor(B),pt.setScissorTest(N),Mt){const Ut=vt.get(R.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+G,Ut.__webglTexture,j)}else if(It){const Ut=vt.get(R.texture),Wt=G||0;I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ut.__webglTexture,j||0,Wt)}b=-1},this.readRenderTargetPixels=function(R,G,j,K,H,Mt,It){if(!(R&&R.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Nt=vt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&It!==void 0&&(Nt=Nt[It]),Nt){pt.bindFramebuffer(I.FRAMEBUFFER,Nt);try{const Ut=R.texture,Wt=Ut.format,Yt=Ut.type;if(!mt.textureFormatReadable(Wt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!mt.textureTypeReadable(Yt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}G>=0&&G<=R.width-K&&j>=0&&j<=R.height-H&&I.readPixels(G,j,K,H,zt.convert(Wt),zt.convert(Yt),Mt)}finally{const Ut=D!==null?vt.get(D).__webglFramebuffer:null;pt.bindFramebuffer(I.FRAMEBUFFER,Ut)}}},this.readRenderTargetPixelsAsync=async function(R,G,j,K,H,Mt,It){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Nt=vt.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&It!==void 0&&(Nt=Nt[It]),Nt){const Ut=R.texture,Wt=Ut.format,Yt=Ut.type;if(!mt.textureFormatReadable(Wt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!mt.textureTypeReadable(Yt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(G>=0&&G<=R.width-K&&j>=0&&j<=R.height-H){pt.bindFramebuffer(I.FRAMEBUFFER,Nt);const Bt=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,Bt),I.bufferData(I.PIXEL_PACK_BUFFER,Mt.byteLength,I.STREAM_READ),I.readPixels(G,j,K,H,zt.convert(Wt),zt.convert(Yt),0);const Qt=D!==null?vt.get(D).__webglFramebuffer:null;pt.bindFramebuffer(I.FRAMEBUFFER,Qt);const ue=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await su(I,ue,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,Bt),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,Mt),I.deleteBuffer(Bt),I.deleteSync(ue),Mt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(R,G=null,j=0){R.isTexture!==!0&&(ss("WebGLRenderer: copyFramebufferToTexture function signature has changed."),G=arguments[0]||null,R=arguments[1]);const K=Math.pow(2,-j),H=Math.floor(R.image.width*K),Mt=Math.floor(R.image.height*K),It=G!==null?G.x:0,Nt=G!==null?G.y:0;w.setTexture2D(R,0),I.copyTexSubImage2D(I.TEXTURE_2D,j,0,0,It,Nt,H,Mt),pt.unbindTexture()},this.copyTextureToTexture=function(R,G,j=null,K=null,H=0){R.isTexture!==!0&&(ss("WebGLRenderer: copyTextureToTexture function signature has changed."),K=arguments[0]||null,R=arguments[1],G=arguments[2],H=arguments[3]||0,j=null);let Mt,It,Nt,Ut,Wt,Yt,Bt,Qt,ue;const de=R.isCompressedTexture?R.mipmaps[H]:R.image;j!==null?(Mt=j.max.x-j.min.x,It=j.max.y-j.min.y,Nt=j.isBox3?j.max.z-j.min.z:1,Ut=j.min.x,Wt=j.min.y,Yt=j.isBox3?j.min.z:0):(Mt=de.width,It=de.height,Nt=de.depth||1,Ut=0,Wt=0,Yt=0),K!==null?(Bt=K.x,Qt=K.y,ue=K.z):(Bt=0,Qt=0,ue=0);const ke=zt.convert(G.format),te=zt.convert(G.type);let Vt;G.isData3DTexture?(w.setTexture3D(G,0),Vt=I.TEXTURE_3D):G.isDataArrayTexture||G.isCompressedArrayTexture?(w.setTexture2DArray(G,0),Vt=I.TEXTURE_2D_ARRAY):(w.setTexture2D(G,0),Vt=I.TEXTURE_2D),I.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,G.flipY),I.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,G.premultiplyAlpha),I.pixelStorei(I.UNPACK_ALIGNMENT,G.unpackAlignment);const Dn=I.getParameter(I.UNPACK_ROW_LENGTH),ee=I.getParameter(I.UNPACK_IMAGE_HEIGHT),cn=I.getParameter(I.UNPACK_SKIP_PIXELS),Ki=I.getParameter(I.UNPACK_SKIP_ROWS),Ye=I.getParameter(I.UNPACK_SKIP_IMAGES);I.pixelStorei(I.UNPACK_ROW_LENGTH,de.width),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,de.height),I.pixelStorei(I.UNPACK_SKIP_PIXELS,Ut),I.pixelStorei(I.UNPACK_SKIP_ROWS,Wt),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Yt);const As=R.isDataArrayTexture||R.isData3DTexture,fe=G.isDataArrayTexture||G.isData3DTexture;if(R.isRenderTargetTexture||R.isDepthTexture){const mn=vt.get(R),Cs=vt.get(G),je=vt.get(mn.__renderTarget),jn=vt.get(Cs.__renderTarget);pt.bindFramebuffer(I.READ_FRAMEBUFFER,je.__webglFramebuffer),pt.bindFramebuffer(I.DRAW_FRAMEBUFFER,jn.__webglFramebuffer);for(let Jn=0;Jn<Nt;Jn++)As&&I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,vt.get(R).__webglTexture,H,Yt+Jn),R.isDepthTexture?(fe&&I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,vt.get(G).__webglTexture,H,ue+Jn),I.blitFramebuffer(Ut,Wt,Mt,It,Bt,Qt,Mt,It,I.DEPTH_BUFFER_BIT,I.NEAREST)):fe?I.copyTexSubImage3D(Vt,H,Bt,Qt,ue+Jn,Ut,Wt,Mt,It):I.copyTexSubImage2D(Vt,H,Bt,Qt,ue+Jn,Ut,Wt,Mt,It);pt.bindFramebuffer(I.READ_FRAMEBUFFER,null),pt.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else fe?R.isDataTexture||R.isData3DTexture?I.texSubImage3D(Vt,H,Bt,Qt,ue,Mt,It,Nt,ke,te,de.data):G.isCompressedArrayTexture?I.compressedTexSubImage3D(Vt,H,Bt,Qt,ue,Mt,It,Nt,ke,de.data):I.texSubImage3D(Vt,H,Bt,Qt,ue,Mt,It,Nt,ke,te,de):R.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,H,Bt,Qt,Mt,It,ke,te,de.data):R.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,H,Bt,Qt,de.width,de.height,ke,de.data):I.texSubImage2D(I.TEXTURE_2D,H,Bt,Qt,Mt,It,ke,te,de);I.pixelStorei(I.UNPACK_ROW_LENGTH,Dn),I.pixelStorei(I.UNPACK_IMAGE_HEIGHT,ee),I.pixelStorei(I.UNPACK_SKIP_PIXELS,cn),I.pixelStorei(I.UNPACK_SKIP_ROWS,Ki),I.pixelStorei(I.UNPACK_SKIP_IMAGES,Ye),H===0&&G.generateMipmaps&&I.generateMipmap(Vt),pt.unbindTexture()},this.copyTextureToTexture3D=function(R,G,j=null,K=null,H=0){return R.isTexture!==!0&&(ss("WebGLRenderer: copyTextureToTexture3D function signature has changed."),j=arguments[0]||null,K=arguments[1]||null,R=arguments[2],G=arguments[3],H=arguments[4]||0),ss('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(R,G,j,K,H)},this.initRenderTarget=function(R){vt.get(R).__webglFramebuffer===void 0&&w.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?w.setTextureCube(R,0):R.isData3DTexture?w.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?w.setTexture2DArray(R,0):w.setTexture2D(R,0),pt.unbindTexture()},this.resetState=function(){S=0,P=0,D=null,pt.reset(),$t.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return _n}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorspace=Jt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Jt._getUnpackColorSpace()}}class so extends Ee{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ge,this.environmentIntensity=1,this.environmentRotation=new ge,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}}class ro extends Pe{constructor(t=null,e=1,n=1,i,r,a,o,c,l=He,h=He,d,u){super(null,a,o,c,l,h,i,r,d,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ol extends re{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Xi=new se,cl=new se,or=[],ll=new Un,Bm=new se,fs=new ae,ps=new os;class qi extends ae{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ol(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Bm)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Un),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Xi),ll.copy(t.boundingBox).applyMatrix4(Xi),this.boundingBox.union(ll)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new os),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Xi),ps.copy(t.boundingSphere).applyMatrix4(Xi),this.boundingSphere.union(ps)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){const n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){const n=this.matrixWorld,i=this.count;if(fs.geometry=this.geometry,fs.material=this.material,fs.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ps.copy(this.boundingSphere),ps.applyMatrix4(n),t.ray.intersectsSphere(ps)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Xi),cl.multiplyMatrices(n,Xi),fs.matrixWorld=cl,fs.raycast(t,or);for(let a=0,o=or.length;a<o;a++){const c=or[a];c.instanceId=r,c.object=this,e.push(c)}or.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new ol(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){const n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new ro(new Float32Array(i*this.count),i,this.count,Zr,ln));const r=this.morphTexture.source.data.data;let a=0;for(let l=0;l<n.length;l++)a+=n[l];const o=this.geometry.morphTargetsRelative?1:1-a,c=i*t;r[c]=o,r.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}}class ye extends Pe{constructor(t,e,n,i,r,a,o,c,l){super(t,e,n,i,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}}class dn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let i=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(i=Math.floor(o+(c-o)/2),l=n[i]-a,l<0)o=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===a)return i/(r-1);const h=n[i],u=n[i+1]-h,f=(a-h)/u;return(i+f)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);const a=this.getPoint(i),o=this.getPoint(r),c=e||(a.isVector2?new Tt:new L);return c.copy(o).sub(a).normalize(),c}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new L,i=[],r=[],a=[],o=new L,c=new se;for(let f=0;f<=t;f++){const g=f/t;i[f]=this.getTangentAt(g,new L)}r[0]=new L,a[0]=new L;let l=Number.MAX_VALUE;const h=Math.abs(i[0].x),d=Math.abs(i[0].y),u=Math.abs(i[0].z);h<=l&&(l=h,n.set(1,0,0)),d<=l&&(l=d,n.set(0,1,0)),u<=l&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let f=1;f<=t;f++){if(r[f]=r[f-1].clone(),a[f]=a[f-1].clone(),o.crossVectors(i[f-1],i[f]),o.length()>Number.EPSILON){o.normalize();const g=Math.acos(_e(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(c.makeRotationAxis(o,g))}a[f].crossVectors(i[f],r[f])}if(e===!0){let f=Math.acos(_e(r[0].dot(r[t]),-1,1));f/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(f=-f);for(let g=1;g<=t;g++)r[g].applyMatrix4(c.makeRotationAxis(i[g],f*g)),a[g].crossVectors(i[g],r[g])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class ao extends dn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(t,e=new Tt){const n=e,i=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);const o=this.aStartAngle+t*r;let c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),u=c-this.aX,f=l-this.aY;c=u*h-f*d+this.aX,l=u*d+f*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class Om extends ao{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function oo(){let s=0,t=0,e=0,n=0;function i(r,a,o,c){s=r,t=o,e=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){i(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,d){let u=(a-r)/l-(o-r)/(l+h)+(o-a)/h,f=(o-a)/h-(c-a)/(h+d)+(c-o)/d;u*=h,f*=h,i(a,o,u,f)},calc:function(r){const a=r*r,o=a*r;return s+t*r+e*a+n*o}}}const cr=new L,co=new oo,lo=new oo,ho=new oo;class zm extends dn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new L){const n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=i[(o-1)%r]:(cr.subVectors(i[0],i[1]).add(i[0]),l=cr);const d=i[o%r],u=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(cr.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=cr),this.curveType==="centripetal"||this.curveType==="chordal"){const f=this.curveType==="chordal"?.5:.25;let g=Math.pow(l.distanceToSquared(d),f),v=Math.pow(d.distanceToSquared(u),f),m=Math.pow(u.distanceToSquared(h),f);v<1e-4&&(v=1),g<1e-4&&(g=v),m<1e-4&&(m=v),co.initNonuniformCatmullRom(l.x,d.x,u.x,h.x,g,v,m),lo.initNonuniformCatmullRom(l.y,d.y,u.y,h.y,g,v,m),ho.initNonuniformCatmullRom(l.z,d.z,u.z,h.z,g,v,m)}else this.curveType==="catmullrom"&&(co.initCatmullRom(l.x,d.x,u.x,h.x,this.tension),lo.initCatmullRom(l.y,d.y,u.y,h.y,this.tension),ho.initCatmullRom(l.z,d.z,u.z,h.z,this.tension));return n.set(co.calc(c),lo.calc(c),ho.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new L().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function hl(s,t,e,n,i){const r=(n-t)*.5,a=(i-e)*.5,o=s*s,c=s*o;return(2*e-2*n+r+a)*c+(-3*e+3*n-2*r-a)*o+r*s+e}function Vm(s,t){const e=1-s;return e*e*t}function km(s,t){return 2*(1-s)*s*t}function Gm(s,t){return s*s*t}function ms(s,t,e,n){return Vm(s,t)+km(s,e)+Gm(s,n)}function Hm(s,t){const e=1-s;return e*e*e*t}function Wm(s,t){const e=1-s;return 3*e*e*s*t}function Xm(s,t){return 3*(1-s)*s*s*t}function qm(s,t){return s*s*s*t}function gs(s,t,e,n,i){return Hm(s,t)+Wm(s,e)+Xm(s,n)+qm(s,i)}class ul extends dn{constructor(t=new Tt,e=new Tt,n=new Tt,i=new Tt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new Tt){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(gs(t,i.x,r.x,a.x,o.x),gs(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Ym extends dn{constructor(t=new L,e=new L,n=new L,i=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new L){const n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(gs(t,i.x,r.x,a.x,o.x),gs(t,i.y,r.y,a.y,o.y),gs(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class dl extends dn{constructor(t=new Tt,e=new Tt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new Tt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new Tt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Zm extends dn{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class fl extends dn{constructor(t=new Tt,e=new Tt,n=new Tt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new Tt){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(ms(t,i.x,r.x,a.x),ms(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class $m extends dn{constructor(t=new L,e=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new L){const n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(ms(t,i.x,r.x,a.x),ms(t,i.y,r.y,a.y),ms(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class pl extends dn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new Tt){const n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,c=i[a===0?a:a-1],l=i[a],h=i[a>i.length-2?i.length-1:a+1],d=i[a>i.length-3?i.length-1:a+2];return n.set(hl(o,c.x,l.x,h.x,d.x),hl(o,c.y,l.y,h.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const i=t.points[e];this.points.push(new Tt().fromArray(i))}return this}}var uo=Object.freeze({__proto__:null,ArcCurve:Om,CatmullRomCurve3:zm,CubicBezierCurve:ul,CubicBezierCurve3:Ym,EllipseCurve:ao,LineCurve:dl,LineCurve3:Zm,QuadraticBezierCurve:fl,QuadraticBezierCurve3:$m,SplineCurve:pl});class jm extends dn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new uo[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),i=this.getCurveLengths();let r=0;for(;r<i.length;){if(i[r]>=n){const a=i[r]-n,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let i=0,r=this.curves;i<r.length;i++){const a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,c=a.getPoints(o);for(let l=0;l<c.length;l++){const h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const i=t.curves[e];this.curves.push(new uo[i.type]().fromJSON(i))}return this}}class ml extends jm{constructor(t){super(),this.type="Path",this.currentPoint=new Tt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){const n=new dl(this.currentPoint.clone(),new Tt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){const r=new fl(this.currentPoint.clone(),new Tt(t,e),new Tt(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){const o=new ul(this.currentPoint.clone(),new Tt(t,e),new Tt(n,i),new Tt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){const e=[this.currentPoint.clone()].concat(t),n=new pl(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){const o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+o,e+c,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,c){const l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,i,r,a,o,c),this}absellipse(t,e,n,i,r,a,o,c){const l=new ao(t,e,n,i,r,a,o,c);if(this.curves.length>0){const d=l.getPoint(0);d.equals(this.currentPoint)||this.lineTo(d.x,d.y)}this.curves.push(l);const h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){const t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}}class fo extends Ue{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);const r=[],a=[],o=[],c=[],l=new L,h=new Tt;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let d=0,u=3;d<=e;d++,u+=3){const f=n+d/e*i;l.x=t*Math.cos(f),l.y=t*Math.sin(f),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,c.push(h.x,h.y)}for(let d=1;d<=e;d++)r.push(d,d+1,0);this.setIndex(r),this.setAttribute("position",new we(a,3)),this.setAttribute("normal",new we(o,3)),this.setAttribute("uv",new we(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new fo(t.radius,t.segments,t.thetaStart,t.thetaLength)}}class vs extends Ue{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};const r=[],a=[];o(i),l(n),h(),this.setAttribute("position",new we(r,3)),this.setAttribute("normal",new we(r.slice(),3)),this.setAttribute("uv",new we(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(M){const x=new L,y=new L,T=new L;for(let S=0;S<e.length;S+=3)f(e[S+0],x),f(e[S+1],y),f(e[S+2],T),c(x,y,T,M)}function c(M,x,y,T){const S=T+1,P=[];for(let D=0;D<=S;D++){P[D]=[];const b=M.clone().lerp(y,D/S),_=x.clone().lerp(y,D/S),A=S-D;for(let B=0;B<=A;B++)B===0&&D===S?P[D][B]=b:P[D][B]=b.clone().lerp(_,B/A)}for(let D=0;D<S;D++)for(let b=0;b<2*(S-D)-1;b++){const _=Math.floor(b/2);b%2===0?(u(P[D][_+1]),u(P[D+1][_]),u(P[D][_])):(u(P[D][_+1]),u(P[D+1][_+1]),u(P[D+1][_]))}}function l(M){const x=new L;for(let y=0;y<r.length;y+=3)x.x=r[y+0],x.y=r[y+1],x.z=r[y+2],x.normalize().multiplyScalar(M),r[y+0]=x.x,r[y+1]=x.y,r[y+2]=x.z}function h(){const M=new L;for(let x=0;x<r.length;x+=3){M.x=r[x+0],M.y=r[x+1],M.z=r[x+2];const y=m(M)/2/Math.PI+.5,T=p(M)/Math.PI+.5;a.push(y,1-T)}g(),d()}function d(){for(let M=0;M<a.length;M+=6){const x=a[M+0],y=a[M+2],T=a[M+4],S=Math.max(x,y,T),P=Math.min(x,y,T);S>.9&&P<.1&&(x<.2&&(a[M+0]+=1),y<.2&&(a[M+2]+=1),T<.2&&(a[M+4]+=1))}}function u(M){r.push(M.x,M.y,M.z)}function f(M,x){const y=M*3;x.x=t[y+0],x.y=t[y+1],x.z=t[y+2]}function g(){const M=new L,x=new L,y=new L,T=new L,S=new Tt,P=new Tt,D=new Tt;for(let b=0,_=0;b<r.length;b+=9,_+=6){M.set(r[b+0],r[b+1],r[b+2]),x.set(r[b+3],r[b+4],r[b+5]),y.set(r[b+6],r[b+7],r[b+8]),S.set(a[_+0],a[_+1]),P.set(a[_+2],a[_+3]),D.set(a[_+4],a[_+5]),T.copy(M).add(x).add(y).divideScalar(3);const A=m(T);v(S,_+0,M,A),v(P,_+2,x,A),v(D,_+4,y,A)}}function v(M,x,y,T){T<0&&M.x===1&&(a[x]=M.x-1),y.x===0&&y.z===0&&(a[x]=T/2/Math.PI+.5)}function m(M){return Math.atan2(M.z,-M.x)}function p(M){return Math.atan2(-M.y,Math.sqrt(M.x*M.x+M.z*M.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new vs(t.vertices,t.indices,t.radius,t.details)}}class po extends vs{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new po(t.radius,t.detail)}}class mo extends ml{constructor(t){super(t),this.uuid=ti(),this.type="Shape",this.holes=[]}getPointsHoles(t){const e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){const t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){const i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){const i=t.holes[e];this.holes.push(new ml().fromJSON(i))}return this}}const Jm={triangulate:function(s,t,e=2){const n=t&&t.length,i=n?t[0]*e:s.length;let r=gl(s,0,i,e,!0);const a=[];if(!r||r.next===r.prev)return a;let o,c,l,h,d,u,f;if(n&&(r=n0(s,t,r,e)),s.length>80*e){o=l=s[0],c=h=s[1];for(let g=e;g<i;g+=e)d=s[g],u=s[g+1],d<o&&(o=d),u<c&&(c=u),d>l&&(l=d),u>h&&(h=u);f=Math.max(l-o,h-c),f=f!==0?32767/f:0}return ys(r,a,e,o,c,f,0),a}};function gl(s,t,e,n,i){let r,a;if(i===f0(s,t,e,n)>0)for(r=t;r<e;r+=n)a=Ml(r,s[r],s[r+1],a);else for(r=e-n;r>=t;r-=n)a=Ml(r,s[r],s[r+1],a);return a&&lr(a,a.next)&&(xs(a),a=a.next),a}function ui(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(lr(e,e.next)||pe(e.prev,e,e.next)===0)){if(xs(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function ys(s,t,e,n,i,r,a){if(!s)return;!a&&r&&o0(s,n,i,r);let o=s,c,l;for(;s.prev!==s.next;){if(c=s.prev,l=s.next,r?Qm(s,n,i,r):Km(s)){t.push(c.i/e|0),t.push(s.i/e|0),t.push(l.i/e|0),xs(s),s=l.next,o=l.next;continue}if(s=l,s===o){a?a===1?(s=t0(ui(s),t,e),ys(s,t,e,n,i,r,2)):a===2&&e0(s,t,e,n,i,r):ys(ui(s),t,e,n,i,r,1);break}}}function Km(s){const t=s.prev,e=s,n=s.next;if(pe(t,e,n)>=0)return!1;const i=t.x,r=e.x,a=n.x,o=t.y,c=e.y,l=n.y,h=i<r?i<a?i:a:r<a?r:a,d=o<c?o<l?o:l:c<l?c:l,u=i>r?i>a?i:a:r>a?r:a,f=o>c?o>l?o:l:c>l?c:l;let g=n.next;for(;g!==t;){if(g.x>=h&&g.x<=u&&g.y>=d&&g.y<=f&&Yi(i,o,r,c,a,l,g.x,g.y)&&pe(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function Qm(s,t,e,n){const i=s.prev,r=s,a=s.next;if(pe(i,r,a)>=0)return!1;const o=i.x,c=r.x,l=a.x,h=i.y,d=r.y,u=a.y,f=o<c?o<l?o:l:c<l?c:l,g=h<d?h<u?h:u:d<u?d:u,v=o>c?o>l?o:l:c>l?c:l,m=h>d?h>u?h:u:d>u?d:u,p=go(f,g,t,e,n),M=go(v,m,t,e,n);let x=s.prevZ,y=s.nextZ;for(;x&&x.z>=p&&y&&y.z<=M;){if(x.x>=f&&x.x<=v&&x.y>=g&&x.y<=m&&x!==i&&x!==a&&Yi(o,h,c,d,l,u,x.x,x.y)&&pe(x.prev,x,x.next)>=0||(x=x.prevZ,y.x>=f&&y.x<=v&&y.y>=g&&y.y<=m&&y!==i&&y!==a&&Yi(o,h,c,d,l,u,y.x,y.y)&&pe(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;x&&x.z>=p;){if(x.x>=f&&x.x<=v&&x.y>=g&&x.y<=m&&x!==i&&x!==a&&Yi(o,h,c,d,l,u,x.x,x.y)&&pe(x.prev,x,x.next)>=0)return!1;x=x.prevZ}for(;y&&y.z<=M;){if(y.x>=f&&y.x<=v&&y.y>=g&&y.y<=m&&y!==i&&y!==a&&Yi(o,h,c,d,l,u,y.x,y.y)&&pe(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function t0(s,t,e){let n=s;do{const i=n.prev,r=n.next.next;!lr(i,r)&&vl(i,n,n.next,r)&&Ms(i,r)&&Ms(r,i)&&(t.push(i.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),xs(n),xs(n.next),n=s=r),n=n.next}while(n!==s);return ui(n)}function e0(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&h0(a,o)){let c=yl(a,o);a=ui(a,a.next),c=ui(c,c.next),ys(a,t,e,n,i,r,0),ys(c,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function n0(s,t,e,n){const i=[];let r,a,o,c,l;for(r=0,a=t.length;r<a;r++)o=t[r]*n,c=r<a-1?t[r+1]*n:s.length,l=gl(s,o,c,n,!1),l===l.next&&(l.steiner=!0),i.push(l0(l));for(i.sort(i0),r=0;r<i.length;r++)e=s0(i[r],e);return e}function i0(s,t){return s.x-t.x}function s0(s,t){const e=r0(s,t);if(!e)return t;const n=yl(e,s);return ui(n,n.next),ui(e,e.next)}function r0(s,t){let e=t,n=-1/0,i;const r=s.x,a=s.y;do{if(a<=e.y&&a>=e.next.y&&e.next.y!==e.y){const u=e.x+(a-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=r&&u>n&&(n=u,i=e.x<e.next.x?e:e.next,u===r))return i}e=e.next}while(e!==t);if(!i)return null;const o=i,c=i.x,l=i.y;let h=1/0,d;e=i;do r>=e.x&&e.x>=c&&r!==e.x&&Yi(a<l?r:n,a,c,l,a<l?n:r,a,e.x,e.y)&&(d=Math.abs(a-e.y)/(r-e.x),Ms(e,s)&&(d<h||d===h&&(e.x>i.x||e.x===i.x&&a0(i,e)))&&(i=e,h=d)),e=e.next;while(e!==o);return i}function a0(s,t){return pe(s.prev,s,t.prev)<0&&pe(t.next,s,s.next)<0}function o0(s,t,e,n){let i=s;do i.z===0&&(i.z=go(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,c0(i)}function c0(s){let t,e,n,i,r,a,o,c,l=1;do{for(e=s,s=null,r=null,a=0;e;){for(a++,n=e,o=0,t=0;t<l&&(o++,n=n.nextZ,!!n);t++);for(c=l;o>0||c>0&&n;)o!==0&&(c===0||!n||e.z<=n.z)?(i=e,e=e.nextZ,o--):(i=n,n=n.nextZ,c--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;e=n}r.nextZ=null,l*=2}while(a>1);return s}function go(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function l0(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function Yi(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function h0(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!u0(s,t)&&(Ms(s,t)&&Ms(t,s)&&d0(s,t)&&(pe(s.prev,s,t.prev)||pe(s,t.prev,t))||lr(s,t)&&pe(s.prev,s,s.next)>0&&pe(t.prev,t,t.next)>0)}function pe(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function lr(s,t){return s.x===t.x&&s.y===t.y}function vl(s,t,e,n){const i=ur(pe(s,t,e)),r=ur(pe(s,t,n)),a=ur(pe(e,n,s)),o=ur(pe(e,n,t));return!!(i!==r&&a!==o||i===0&&hr(s,e,t)||r===0&&hr(s,n,t)||a===0&&hr(e,s,n)||o===0&&hr(e,t,n))}function hr(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function ur(s){return s>0?1:s<0?-1:0}function u0(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&vl(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Ms(s,t){return pe(s.prev,s,s.next)<0?pe(s,t,s.next)>=0&&pe(s,s.prev,t)>=0:pe(s,t,s.prev)<0||pe(s,s.next,t)<0}function d0(s,t){let e=s,n=!1;const i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function yl(s,t){const e=new vo(s.i,s.x,s.y),n=new vo(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function Ml(s,t,e,n){const i=new vo(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function xs(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function vo(s,t,e){this.i=s,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function f0(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}class _s{static area(t){const e=t.length;let n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return _s.area(t)<0}static triangulateShape(t,e){const n=[],i=[],r=[];xl(t),_l(n,t);let a=t.length;e.forEach(xl);for(let c=0;c<e.length;c++)i.push(a),a+=e[c].length,_l(n,e[c]);const o=Jm.triangulate(n,i);for(let c=0;c<o.length;c+=3)r.push(o.slice(c,c+3));return r}}function xl(s){const t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function _l(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}class dr extends Ue{constructor(t=new mo([new Tt(.5,.5),new Tt(-.5,.5),new Tt(-.5,-.5),new Tt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];const n=this,i=[],r=[];for(let o=0,c=t.length;o<c;o++){const l=t[o];a(l)}this.setAttribute("position",new we(i,3)),this.setAttribute("uv",new we(r,2)),this.computeVertexNormals();function a(o){const c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,d=e.depth!==void 0?e.depth:1;let u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,f=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:f-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3;const p=e.extrudePath,M=e.UVGenerator!==void 0?e.UVGenerator:p0;let x,y=!1,T,S,P,D;p&&(x=p.getSpacedPoints(h),y=!0,u=!1,T=p.computeFrenetFrames(h,!1),S=new L,P=new L,D=new L),u||(m=0,f=0,g=0,v=0);const b=o.extractPoints(l);let _=b.shape;const A=b.holes;if(!_s.isClockWise(_)){_=_.reverse();for(let it=0,lt=A.length;it<lt;it++){const I=A[it];_s.isClockWise(I)&&(A[it]=I.reverse())}}const N=_s.triangulateShape(_,A),V=_;for(let it=0,lt=A.length;it<lt;it++){const I=A[it];_=_.concat(I)}function q(it,lt,I){return lt||console.error("THREE.ExtrudeGeometry: vec does not exist"),it.clone().addScaledVector(lt,I)}const W=_.length,Z=N.length;function Y(it,lt,I){let Et,nt,mt;const pt=it.x-lt.x,bt=it.y-lt.y,vt=I.x-it.x,w=I.y-it.y,E=pt*pt+bt*bt,k=pt*w-bt*vt;if(Math.abs(k)>Number.EPSILON){const J=Math.sqrt(E),st=Math.sqrt(vt*vt+w*w),tt=lt.x-bt/J,Ct=lt.y+pt/J,St=I.x-w/st,wt=I.y+vt/st,Xt=((St-tt)*w-(wt-Ct)*vt)/(pt*w-bt*vt);Et=tt+pt*Xt-it.x,nt=Ct+bt*Xt-it.y;const ot=Et*Et+nt*nt;if(ot<=2)return new Tt(Et,nt);mt=Math.sqrt(ot/2)}else{let J=!1;pt>Number.EPSILON?vt>Number.EPSILON&&(J=!0):pt<-Number.EPSILON?vt<-Number.EPSILON&&(J=!0):Math.sign(bt)===Math.sign(w)&&(J=!0),J?(Et=-bt,nt=pt,mt=Math.sqrt(E)):(Et=pt,nt=bt,mt=Math.sqrt(E/2))}return new Tt(Et/mt,nt/mt)}const ct=[];for(let it=0,lt=V.length,I=lt-1,Et=it+1;it<lt;it++,I++,Et++)I===lt&&(I=0),Et===lt&&(Et=0),ct[it]=Y(V[it],V[I],V[Et]);const ft=[];let F,$=ct.concat();for(let it=0,lt=A.length;it<lt;it++){const I=A[it];F=[];for(let Et=0,nt=I.length,mt=nt-1,pt=Et+1;Et<nt;Et++,mt++,pt++)mt===nt&&(mt=0),pt===nt&&(pt=0),F[Et]=Y(I[Et],I[mt],I[pt]);ft.push(F),$=$.concat(F)}for(let it=0;it<m;it++){const lt=it/m,I=f*Math.cos(lt*Math.PI/2),Et=g*Math.sin(lt*Math.PI/2)+v;for(let nt=0,mt=V.length;nt<mt;nt++){const pt=q(V[nt],ct[nt],Et);Q(pt.x,pt.y,-I)}for(let nt=0,mt=A.length;nt<mt;nt++){const pt=A[nt];F=ft[nt];for(let bt=0,vt=pt.length;bt<vt;bt++){const w=q(pt[bt],F[bt],Et);Q(w.x,w.y,-I)}}}const ut=g+v;for(let it=0;it<W;it++){const lt=u?q(_[it],$[it],ut):_[it];y?(P.copy(T.normals[0]).multiplyScalar(lt.x),S.copy(T.binormals[0]).multiplyScalar(lt.y),D.copy(x[0]).add(P).add(S),Q(D.x,D.y,D.z)):Q(lt.x,lt.y,0)}for(let it=1;it<=h;it++)for(let lt=0;lt<W;lt++){const I=u?q(_[lt],$[lt],ut):_[lt];y?(P.copy(T.normals[it]).multiplyScalar(I.x),S.copy(T.binormals[it]).multiplyScalar(I.y),D.copy(x[it]).add(P).add(S),Q(D.x,D.y,D.z)):Q(I.x,I.y,d/h*it)}for(let it=m-1;it>=0;it--){const lt=it/m,I=f*Math.cos(lt*Math.PI/2),Et=g*Math.sin(lt*Math.PI/2)+v;for(let nt=0,mt=V.length;nt<mt;nt++){const pt=q(V[nt],ct[nt],Et);Q(pt.x,pt.y,d+I)}for(let nt=0,mt=A.length;nt<mt;nt++){const pt=A[nt];F=ft[nt];for(let bt=0,vt=pt.length;bt<vt;bt++){const w=q(pt[bt],F[bt],Et);y?Q(w.x,w.y+x[h-1].y,x[h-1].x+I):Q(w.x,w.y,d+I)}}}U(),z();function U(){const it=i.length/3;if(u){let lt=0,I=W*lt;for(let Et=0;Et<Z;Et++){const nt=N[Et];rt(nt[2]+I,nt[1]+I,nt[0]+I)}lt=h+m*2,I=W*lt;for(let Et=0;Et<Z;Et++){const nt=N[Et];rt(nt[0]+I,nt[1]+I,nt[2]+I)}}else{for(let lt=0;lt<Z;lt++){const I=N[lt];rt(I[2],I[1],I[0])}for(let lt=0;lt<Z;lt++){const I=N[lt];rt(I[0]+W*h,I[1]+W*h,I[2]+W*h)}}n.addGroup(it,i.length/3-it,0)}function z(){const it=i.length/3;let lt=0;X(V,lt),lt+=V.length;for(let I=0,Et=A.length;I<Et;I++){const nt=A[I];X(nt,lt),lt+=nt.length}n.addGroup(it,i.length/3-it,1)}function X(it,lt){let I=it.length;for(;--I>=0;){const Et=I;let nt=I-1;nt<0&&(nt=it.length-1);for(let mt=0,pt=h+m*2;mt<pt;mt++){const bt=W*mt,vt=W*(mt+1),w=lt+Et+bt,E=lt+nt+bt,k=lt+nt+vt,J=lt+Et+vt;dt(w,E,k,J)}}}function Q(it,lt,I){c.push(it),c.push(lt),c.push(I)}function rt(it,lt,I){xt(it),xt(lt),xt(I);const Et=i.length/3,nt=M.generateTopUV(n,i,Et-3,Et-2,Et-1);Ot(nt[0]),Ot(nt[1]),Ot(nt[2])}function dt(it,lt,I,Et){xt(it),xt(lt),xt(Et),xt(lt),xt(I),xt(Et);const nt=i.length/3,mt=M.generateSideWallUV(n,i,nt-6,nt-3,nt-2,nt-1);Ot(mt[0]),Ot(mt[1]),Ot(mt[3]),Ot(mt[1]),Ot(mt[2]),Ot(mt[3])}function xt(it){i.push(c[it*3+0]),i.push(c[it*3+1]),i.push(c[it*3+2])}function Ot(it){r.push(it.x),r.push(it.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return m0(e,n,t)}static fromJSON(t,e){const n=[];for(let r=0,a=t.shapes.length;r<a;r++){const o=e[t.shapes[r]];n.push(o)}const i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new uo[i.type]().fromJSON(i)),new dr(n,t.options)}}const p0={generateTopUV:function(s,t,e,n,i){const r=t[e*3],a=t[e*3+1],o=t[n*3],c=t[n*3+1],l=t[i*3],h=t[i*3+1];return[new Tt(r,a),new Tt(o,c),new Tt(l,h)]},generateSideWallUV:function(s,t,e,n,i,r){const a=t[e*3],o=t[e*3+1],c=t[e*3+2],l=t[n*3],h=t[n*3+1],d=t[n*3+2],u=t[i*3],f=t[i*3+1],g=t[i*3+2],v=t[r*3],m=t[r*3+1],p=t[r*3+2];return Math.abs(o-h)<Math.abs(a-l)?[new Tt(a,1-c),new Tt(l,1-d),new Tt(u,1-g),new Tt(v,1-p)]:[new Tt(o,1-c),new Tt(h,1-d),new Tt(f,1-g),new Tt(m,1-p)]}};function m0(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){const r=s[n];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}class fr extends vs{constructor(t=1,e=0){const n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new fr(t.radius,t.detail)}}class yo extends vs{constructor(t=1,e=0){const n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new yo(t.radius,t.detail)}}class Rn extends Ue{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const c=Math.min(a+o,Math.PI);let l=0;const h=[],d=new L,u=new L,f=[],g=[],v=[],m=[];for(let p=0;p<=n;p++){const M=[],x=p/n;let y=0;p===0&&a===0?y=.5/e:p===n&&c===Math.PI&&(y=-.5/e);for(let T=0;T<=e;T++){const S=T/e;d.x=-t*Math.cos(i+S*r)*Math.sin(a+x*o),d.y=t*Math.cos(a+x*o),d.z=t*Math.sin(i+S*r)*Math.sin(a+x*o),g.push(d.x,d.y,d.z),u.copy(d).normalize(),v.push(u.x,u.y,u.z),m.push(S+y,1-x),M.push(l++)}h.push(M)}for(let p=0;p<n;p++)for(let M=0;M<e;M++){const x=h[p][M+1],y=h[p][M],T=h[p+1][M],S=h[p+1][M+1];(p!==0||a>0)&&f.push(x,y,S),(p!==n-1||c<Math.PI)&&f.push(y,T,S)}this.setIndex(f),this.setAttribute("position",new we(g,3)),this.setAttribute("normal",new we(v,3)),this.setAttribute("uv",new we(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Rn(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Zi extends ls{static get type(){return"MeshStandardMaterial"}constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.color=new Dt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Dt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=$o,this.normalScale=new Tt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ge,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class sn extends Zi{static get type(){return"MeshPhysicalMaterial"}constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Tt(1,1),this.clearcoatNormalMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return _e(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(e){this.ior=(1+.4*e)/(1-.4*e)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessRange=[100,400],this.iridescenceThicknessMap=null,this.sheenColor=new Dt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Dt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Dt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._dispersion=0,this._iridescence=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessRange=[...t.iridescenceThicknessRange],this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}}class Mo extends Ee{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Dt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}}class g0 extends Mo{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ee.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Dt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const xo=new se,Sl=new L,Tl=new L;class v0{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Tt(512,512),this.map=null,this.mapPass=null,this.matrix=new se,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new qa,this._frameExtents=new Tt(1,1),this._viewportCount=1,this._viewports=[new me(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;Sl.setFromMatrixPosition(t.matrixWorld),e.position.copy(Sl),Tl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Tl),e.updateMatrixWorld(),xo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(xo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(xo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class y0 extends v0{constructor(){super(new Ya(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class _o extends Mo{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ee.DEFAULT_UP),this.updateMatrix(),this.target=new Ee,this.shadow=new y0}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class M0 extends Mo{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}}const bl=new se;class x0{constructor(t,e,n=0,i=1/0){this.ray=new uc(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new La,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return bl.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(bl),this}intersectObject(t,e=!0,n=[]){return So(t,this,n,e),n.sort(El),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)So(t[i],this,n,e);return n.sort(El),n}}function El(s,t){return s.distance-t.distance}function So(s,t,e,n){let i=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){const r=s.children;for(let a=0,o=r.length;a<o;a++)So(r[a],t,e,!0)}}class wl{constructor(t=1,e=0,n=0){return this.radius=t,this.phi=e,this.theta=n,this}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(_e(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Dr}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Dr);const Al={"roasted-sweet-potato":[{id:"classic",name:"原味烤红薯",tagline:"焦褐薯皮 · 流油蜜肉",hueShift:0,saturation:1,lightness:1,palette:{primary:"#8A3B31",secondary:"#4E201C",highlight:"#F6AA1C",accent:"#C96A0C",plateTint:"#D9C3A8",studioBgTop:"#F3EAE0",studioBgBottom:"#DFCEBA"}},{id:"honey",name:"蜜薯",tagline:"金黄蜜心 · 更甜一点",hueShift:8,saturation:1.1,lightness:1.06,palette:{primary:"#C98A3A",secondary:"#8A5A22",highlight:"#FFD98A",accent:"#E0A24A",plateTint:"#E6D2B4",studioBgTop:"#F8F0E2",studioBgBottom:"#E8D6B8"}},{id:"purple",name:"紫薯",tagline:"紫皮紫心 · 软糯加倍",hueShift:-105,saturation:.95,lightness:.98,palette:{primary:"#7A4E9A",secondary:"#4A2C66",highlight:"#E2C8F5",accent:"#A87CC8",plateTint:"#D8CCE2",studioBgTop:"#F4EFF8",studioBgBottom:"#E2D8EC"}}],"crispy-sweet-potato":[{id:"caramel",name:"焦糖脆壳",tagline:"琥珀糖壳 · 蜜心薯肉",hueShift:0,saturation:1,lightness:1,shellTint:"#FFFFFF",palette:{primary:"#C97524",secondary:"#8F4410",highlight:"#F6C46A",accent:"#D48735",plateTint:"#393432",studioBgTop:"#F0EAE1",studioBgBottom:"#D9CCBD"}},{id:"matcha",name:"抹茶脆壳",tagline:"茶香糖壳 · 清爽回甘",hueShift:95,saturation:.95,lightness:1.02,shellTint:"#8FD08A",shellEmissive:"#3E6B2E",palette:{primary:"#7FA35A",secondary:"#4F6E34",highlight:"#DCEFC0",accent:"#9CBE78",plateTint:"#3A3F34",studioBgTop:"#F0F3EA",studioBgBottom:"#D8E0CC"}},{id:"berry",name:"莓果脆壳",tagline:"莓粉糖壳 · 酸甜少女心",hueShift:-45,saturation:1.05,lightness:1,shellTint:"#FF8FB0",shellEmissive:"#7A2A44",palette:{primary:"#D46A84",secondary:"#9A3E58",highlight:"#FFD0DA",accent:"#E88CA2",plateTint:"#3E3438",studioBgTop:"#F5ECEF",studioBgBottom:"#E4D2D8"}}],"purple-yam-cream":[{id:"purple-yam",name:"紫薯奶油",tagline:"紫薯泥 · 香草奶油",hueShift:0,saturation:1,lightness:1,palette:{primary:"#6E4380",secondary:"#4A2859",highlight:"#F5EEE3",accent:"#8E64A0",plateTint:"#3E393B",studioBgTop:"#EEEBE8",studioBgBottom:"#D7D0CE"}},{id:"taro",name:"芋泥奶油",tagline:"淡紫芋泥 · 更绵密",hueShift:22,saturation:.78,lightness:1.1,palette:{primary:"#9A82C4",secondary:"#6E5A96",highlight:"#FFF6EC",accent:"#B8A2DC",plateTint:"#3E3A40",studioBgTop:"#F2EFF6",studioBgBottom:"#DED8E8"}},{id:"matcha",name:"抹茶奶油",tagline:"茶绿奶油 · 微苦回甘",hueShift:-150,saturation:.9,lightness:1.02,palette:{primary:"#6E8F4E",secondary:"#4A6632",highlight:"#FFF6EC",accent:"#8FB56A",plateTint:"#3A3F34",studioBgTop:"#EFF2EA",studioBgBottom:"#D8E0CC"}}],"peach-jelly":[{id:"peach",name:"蜜桃果冻",tagline:"白桃清透 · 水润 Q 弹",hueShift:0,saturation:1,lightness:1,palette:{primary:"#DC8B8E",secondary:"#C46670",highlight:"#F5EFE5",accent:"#E39FA1",plateTint:"#3D3837",studioBgTop:"#F0ECE7",studioBgBottom:"#DAD0CA"}},{id:"matcha",name:"抹茶奶冻",tagline:"茶绿清透 · 微苦回甘",hueShift:130,saturation:.9,lightness:1.02,palette:{primary:"#7FA35A",secondary:"#5A7E3E",highlight:"#F4FBEC",accent:"#A8CF8E",plateTint:"#3A3F34",studioBgTop:"#F0F3EA",studioBgBottom:"#D8E0CC"},material:{attenuationColor:"#8FBF6A",emissive:"#A8CF8E"}},{id:"berry",name:"莓果果冻",tagline:"莓红透亮 · 酸甜爆汁",hueShift:-22,saturation:1.12,lightness:.98,palette:{primary:"#D46A8E",secondary:"#A8406A",highlight:"#FFE4EE",accent:"#E88CB0",plateTint:"#3E3438",studioBgTop:"#F5ECEF",studioBgBottom:"#E4D2DA"},material:{attenuationColor:"#E86A96",emissive:"#F08CB4"}}]},$i={"roasted-sweet-potato":"classic","crispy-sweet-potato":"caramel","purple-yam-cream":"purple-yam","peach-jelly":"peach"};function _0(s){return Al[s]}function Ss(s,t){const e=Al[s];return e.find(n=>n.id===t)??e[0]}function pr(s){return Math.max(0,Math.min(1,s))}function S0(s,t){if(t.hueShift===0&&t.saturation===1&&t.lightness===1)return;const e=s.attributes.color;if(!e)return;const n=e.array,i=new Dt,r={h:0,s:0,l:0},a=t.hueShift/360;for(let o=0;o<n.length;o+=3)i.setRGB(n[o],n[o+1],n[o+2]),i.getHSL(r,le),r.h=(r.h+a+1)%1,r.s=pr(r.s*t.saturation),r.l=pr(r.l*t.lightness),i.setHSL(r.h,r.s,r.l,le),n[o]=i.r,n[o+1]=i.g,n[o+2]=i.b;e.needsUpdate=!0}function T0(s,t){if(!s||t.hueShift===0&&t.saturation===1&&t.lightness===1)return;const e=s.image;if(!e||typeof e.getContext!="function")return;const n=e.getContext("2d");if(!n)return;const i=e.width,r=e.height,a=n.getImageData(0,0,i,r),o=a.data,c=new Dt,l={h:0,s:0,l:0},h={r:0,g:0,b:0},d=t.hueShift/360;for(let u=0;u<o.length;u+=4)o[u+3]!==0&&(c.setRGB(o[u]/255,o[u+1]/255,o[u+2]/255,le),c.getHSL(l,le),l.h=(l.h+d+1)%1,l.s=pr(l.s*t.saturation),l.l=pr(l.l*t.lightness),c.setHSL(l.h,l.s,l.l,le),c.getRGB(h,le),o[u]=Math.round(h.r*255),o[u+1]=Math.round(h.g*255),o[u+2]=Math.round(h.b*255));n.putImageData(a,0,0),s.needsUpdate=!0}const Cl=s=>{let t;const e=new Set,n=(l,h)=>{const d=typeof l=="function"?l(t):l;if(!Object.is(d,t)){const u=t;t=h??(typeof d!="object"||d===null)?d:Object.assign({},t,d),e.forEach(f=>f(t,u))}},i=()=>t,o={setState:n,getState:i,getInitialState:()=>c,subscribe:l=>(e.add(l),()=>e.delete(l))},c=t=s(n,i,o);return o},b0=(s=>s?Cl(s):Cl);function E0(s){return s&&s.__esModule&&Object.prototype.hasOwnProperty.call(s,"default")?s.default:s}var To={exports:{}},jt={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Rl;function w0(){if(Rl)return jt;Rl=1;var s=Symbol.for("react.element"),t=Symbol.for("react.portal"),e=Symbol.for("react.fragment"),n=Symbol.for("react.strict_mode"),i=Symbol.for("react.profiler"),r=Symbol.for("react.provider"),a=Symbol.for("react.context"),o=Symbol.for("react.forward_ref"),c=Symbol.for("react.suspense"),l=Symbol.for("react.memo"),h=Symbol.for("react.lazy"),d=Symbol.iterator;function u(F){return F===null||typeof F!="object"?null:(F=d&&F[d]||F["@@iterator"],typeof F=="function"?F:null)}var f={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},g=Object.assign,v={};function m(F,$,ut){this.props=F,this.context=$,this.refs=v,this.updater=ut||f}m.prototype.isReactComponent={},m.prototype.setState=function(F,$){if(typeof F!="object"&&typeof F!="function"&&F!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,F,$,"setState")},m.prototype.forceUpdate=function(F){this.updater.enqueueForceUpdate(this,F,"forceUpdate")};function p(){}p.prototype=m.prototype;function M(F,$,ut){this.props=F,this.context=$,this.refs=v,this.updater=ut||f}var x=M.prototype=new p;x.constructor=M,g(x,m.prototype),x.isPureReactComponent=!0;var y=Array.isArray,T=Object.prototype.hasOwnProperty,S={current:null},P={key:!0,ref:!0,__self:!0,__source:!0};function D(F,$,ut){var U,z={},X=null,Q=null;if($!=null)for(U in $.ref!==void 0&&(Q=$.ref),$.key!==void 0&&(X=""+$.key),$)T.call($,U)&&!P.hasOwnProperty(U)&&(z[U]=$[U]);var rt=arguments.length-2;if(rt===1)z.children=ut;else if(1<rt){for(var dt=Array(rt),xt=0;xt<rt;xt++)dt[xt]=arguments[xt+2];z.children=dt}if(F&&F.defaultProps)for(U in rt=F.defaultProps,rt)z[U]===void 0&&(z[U]=rt[U]);return{$$typeof:s,type:F,key:X,ref:Q,props:z,_owner:S.current}}function b(F,$){return{$$typeof:s,type:F.type,key:$,ref:F.ref,props:F.props,_owner:F._owner}}function _(F){return typeof F=="object"&&F!==null&&F.$$typeof===s}function A(F){var $={"=":"=0",":":"=2"};return"$"+F.replace(/[=:]/g,function(ut){return $[ut]})}var B=/\/+/g;function N(F,$){return typeof F=="object"&&F!==null&&F.key!=null?A(""+F.key):$.toString(36)}function V(F,$,ut,U,z){var X=typeof F;(X==="undefined"||X==="boolean")&&(F=null);var Q=!1;if(F===null)Q=!0;else switch(X){case"string":case"number":Q=!0;break;case"object":switch(F.$$typeof){case s:case t:Q=!0}}if(Q)return Q=F,z=z(Q),F=U===""?"."+N(Q,0):U,y(z)?(ut="",F!=null&&(ut=F.replace(B,"$&/")+"/"),V(z,$,ut,"",function(xt){return xt})):z!=null&&(_(z)&&(z=b(z,ut+(!z.key||Q&&Q.key===z.key?"":(""+z.key).replace(B,"$&/")+"/")+F)),$.push(z)),1;if(Q=0,U=U===""?".":U+":",y(F))for(var rt=0;rt<F.length;rt++){X=F[rt];var dt=U+N(X,rt);Q+=V(X,$,ut,dt,z)}else if(dt=u(F),typeof dt=="function")for(F=dt.call(F),rt=0;!(X=F.next()).done;)X=X.value,dt=U+N(X,rt++),Q+=V(X,$,ut,dt,z);else if(X==="object")throw $=String(F),Error("Objects are not valid as a React child (found: "+($==="[object Object]"?"object with keys {"+Object.keys(F).join(", ")+"}":$)+"). If you meant to render a collection of children, use an array instead.");return Q}function q(F,$,ut){if(F==null)return F;var U=[],z=0;return V(F,U,"","",function(X){return $.call(ut,X,z++)}),U}function W(F){if(F._status===-1){var $=F._result;$=$(),$.then(function(ut){(F._status===0||F._status===-1)&&(F._status=1,F._result=ut)},function(ut){(F._status===0||F._status===-1)&&(F._status=2,F._result=ut)}),F._status===-1&&(F._status=0,F._result=$)}if(F._status===1)return F._result.default;throw F._result}var Z={current:null},Y={transition:null},ct={ReactCurrentDispatcher:Z,ReactCurrentBatchConfig:Y,ReactCurrentOwner:S};function ft(){throw Error("act(...) is not supported in production builds of React.")}return jt.Children={map:q,forEach:function(F,$,ut){q(F,function(){$.apply(this,arguments)},ut)},count:function(F){var $=0;return q(F,function(){$++}),$},toArray:function(F){return q(F,function($){return $})||[]},only:function(F){if(!_(F))throw Error("React.Children.only expected to receive a single React element child.");return F}},jt.Component=m,jt.Fragment=e,jt.Profiler=i,jt.PureComponent=M,jt.StrictMode=n,jt.Suspense=c,jt.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=ct,jt.act=ft,jt.cloneElement=function(F,$,ut){if(F==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+F+".");var U=g({},F.props),z=F.key,X=F.ref,Q=F._owner;if($!=null){if($.ref!==void 0&&(X=$.ref,Q=S.current),$.key!==void 0&&(z=""+$.key),F.type&&F.type.defaultProps)var rt=F.type.defaultProps;for(dt in $)T.call($,dt)&&!P.hasOwnProperty(dt)&&(U[dt]=$[dt]===void 0&&rt!==void 0?rt[dt]:$[dt])}var dt=arguments.length-2;if(dt===1)U.children=ut;else if(1<dt){rt=Array(dt);for(var xt=0;xt<dt;xt++)rt[xt]=arguments[xt+2];U.children=rt}return{$$typeof:s,type:F.type,key:z,ref:X,props:U,_owner:Q}},jt.createContext=function(F){return F={$$typeof:a,_currentValue:F,_currentValue2:F,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},F.Provider={$$typeof:r,_context:F},F.Consumer=F},jt.createElement=D,jt.createFactory=function(F){var $=D.bind(null,F);return $.type=F,$},jt.createRef=function(){return{current:null}},jt.forwardRef=function(F){return{$$typeof:o,render:F}},jt.isValidElement=_,jt.lazy=function(F){return{$$typeof:h,_payload:{_status:-1,_result:F},_init:W}},jt.memo=function(F,$){return{$$typeof:l,type:F,compare:$===void 0?null:$}},jt.startTransition=function(F){var $=Y.transition;Y.transition={};try{F()}finally{Y.transition=$}},jt.unstable_act=ft,jt.useCallback=function(F,$){return Z.current.useCallback(F,$)},jt.useContext=function(F){return Z.current.useContext(F)},jt.useDebugValue=function(){},jt.useDeferredValue=function(F){return Z.current.useDeferredValue(F)},jt.useEffect=function(F,$){return Z.current.useEffect(F,$)},jt.useId=function(){return Z.current.useId()},jt.useImperativeHandle=function(F,$,ut){return Z.current.useImperativeHandle(F,$,ut)},jt.useInsertionEffect=function(F,$){return Z.current.useInsertionEffect(F,$)},jt.useLayoutEffect=function(F,$){return Z.current.useLayoutEffect(F,$)},jt.useMemo=function(F,$){return Z.current.useMemo(F,$)},jt.useReducer=function(F,$,ut){return Z.current.useReducer(F,$,ut)},jt.useRef=function(F){return Z.current.useRef(F)},jt.useState=function(F){return Z.current.useState(F)},jt.useSyncExternalStore=function(F,$,ut){return Z.current.useSyncExternalStore(F,$,ut)},jt.useTransition=function(){return Z.current.useTransition()},jt.version="18.3.1",jt}var Pl;function A0(){return Pl||(Pl=1,To.exports=w0()),To.exports}var C0=A0();const bo=E0(C0),R0=s=>s;function P0(s,t=R0){const e=bo.useSyncExternalStore(s.subscribe,bo.useCallback(()=>t(s.getState()),[s,t]),()=>t(s.getInitialState()));return bo.useDebugValue(e),e}const D0=s=>{const t=b0(s),e=n=>P0(t,n);return Object.assign(e,t),e},I0=(s=>D0);function Dl(s,t){let e;try{e=s()}catch{return}return{getItem:i=>{var r;const a=c=>c===null?null:JSON.parse(c,void 0),o=(r=e.getItem(i))!=null?r:null;return Eo(o)?o.then(a):a(o)},setItem:(i,r)=>e.setItem(i,JSON.stringify(r,void 0)),removeItem:i=>e.removeItem(i)}}const Eo=s=>typeof s?.then=="function",L0=s=>({then(t){return t?wo(t)(s):this}}),wo=s=>t=>{try{const e=s(t);return Eo(e)?e:L0(e)}catch(e){return{then(n,i){return i?wo(i)(e):this}}}},F0=(s,t)=>(e,n,i)=>{let r={storage:Dl(()=>window.localStorage),partialize:m=>m,version:0,merge:(m,p)=>({...p,...m}),...t},a=!1,o=0;const c=new Set,l=new Set;let h=r.storage;if(!h)return s((...m)=>{console.warn(`[zustand persist middleware] Unable to update item '${r.name}', the given storage is currently unavailable.`),e(...m)},n,i);const d=()=>{const m=r.partialize({...n()});return h.setItem(r.name,{state:m,version:r.version})},u=i.setState;i.setState=(...m)=>(u(...m),d());const f=s((...m)=>(e(...m),d()),n,i);i.getInitialState=()=>f;let g;const v=()=>{var m,p;if(!h)return;const M=++o;a=!1,c.forEach(y=>{var T;return y((T=n())!=null?T:f)});const x=((p=r.onRehydrateStorage)==null?void 0:p.call(r,(m=n())!=null?m:f))||void 0;return wo(h.getItem.bind(h))(r.name).then(y=>{if(y)if(typeof y.version=="number"&&y.version!==r.version){if(r.migrate){const T=r.migrate(y.state,y.version);return Eo(T)?T.then(S=>[!0,S]):[!0,T]}console.error("State loaded from storage couldn't be migrated since no migrate function was provided")}else return[!1,y.state];return[!1,void 0]}).then(y=>{var T;if(M!==o)return;const[S,P]=y;if(g=r.merge(P,(T=n())!=null?T:f),e(g,!0),S)return d()}).then(()=>{M===o&&(x?.(n(),void 0),g=n(),a=!0,l.forEach(y=>y(g)))}).then(()=>{},y=>{M===o&&x?.(void 0,y)})};return i.persist={setOptions:m=>{("name"in m&&m.name!==r.name||m.storage&&m.storage!==h)&&++o,r={...r,...m},m.storage&&(h=m.storage)},clearStorage:()=>{++o,h?.removeItem(r.name)},getOptions:()=>r,rehydrate:()=>{try{return Promise.resolve(v())}catch(m){return Promise.reject(m)}},hasHydrated:()=>a,onHydrate:m=>(c.add(m),()=>{c.delete(m)}),onFinishHydration:m=>(l.add(m),()=>{l.delete(m)})},r.skipHydration||v(),g||f},N0=()=>({"roasted-sweet-potato":{...Ke["roasted-sweet-potato"].defaultPhysics},"crispy-sweet-potato":{...Ke["crispy-sweet-potato"].defaultPhysics},"purple-yam-cream":{...Ke["purple-yam-cream"].defaultPhysics},"peach-jelly":{...Ke["peach-jelly"].defaultPhysics}}),U0=()=>({"roasted-sweet-potato":{collected:!0,collectedAt:new Date().toISOString(),squishCount:0,crackCount:0,shardCrushCount:0},"crispy-sweet-potato":{collected:!1,collectedAt:null,squishCount:0,crackCount:0,shardCrushCount:0},"purple-yam-cream":{collected:!1,collectedAt:null,squishCount:0,crackCount:0,shardCrushCount:0},"peach-jelly":{collected:!1,collectedAt:null,squishCount:0,crackCount:0,shardCrushCount:0}}),oe=I0()(F0((s,t)=>({currentToyId:"roasted-sweet-potato",interactionMode:"squish",physicsOverrides:N0(),materialPresets:{...vn},variantByToy:{...$i},triedVariants:{[`roasted-sweet-potato:${$i["roasted-sweet-potato"]}`]:new Date().toISOString()},collection:U0(),sfxVolume:.82,muted:!1,ambienceEnabled:!1,hapticsEnabled:!0,bagged:!0,packageState:"SEALED",bagTransitioning:!1,crustPhase:"intact",crustIntegrity:1,remainingShards:0,sandCrumbled:!1,resetSignal:0,hasInteracted:!1,isActivelyPlaying:!1,cabinetOpen:!1,feelPanelOpen:!1,materialPanelOpen:!1,variantPanelOpen:!1,settingsOpen:!1,toastMessage:null,selectToy:e=>s(n=>{const i=n.variantByToy[e]??$i[e],r=`${e}:${i}`;return{currentToyId:e,crustPhase:"intact",crustIntegrity:1,remainingShards:0,sandCrumbled:!1,bagged:!0,packageState:"SEALED",resetSignal:n.resetSignal+1,cabinetOpen:!1,feelPanelOpen:!1,materialPanelOpen:!1,variantPanelOpen:!1,triedVariants:n.triedVariants[r]?n.triedVariants:{...n.triedVariants,[r]:new Date().toISOString()}}}),cycleToy:(e=1)=>{const i=(Je.findIndex(r=>r.id===t().currentToyId)+e+Je.length)%Je.length;t().selectToy(Je[i].id)},setInteractionMode:e=>s({interactionMode:e}),selectMaterialPreset:e=>s(n=>{const i=Fe[e];if(!i)return n;const r=n.currentToyId,a=n.physicsOverrides[r].brittleness;return{sandCrumbled:!1,materialPresets:{...n.materialPresets,[r]:e},physicsOverrides:{...n.physicsOverrides,[r]:th(i,a)},toastMessage:`已切换材质：${i.name} · ${i.uiMeta.experienceTip}`}}),selectVariant:e=>t().selectVariantForToy(t().currentToyId,e),selectVariantForToy:(e,n)=>s(i=>{const r=Ss(e,n),a=`${e}:${r.id}`,o=!!i.triedVariants[a];return i.variantByToy[e]===r.id&&o?i:{variantByToy:{...i.variantByToy,[e]:r.id},triedVariants:o?i.triedVariants:{...i.triedVariants,[a]:new Date().toISOString()},toastMessage:`已切换口味：${r.name}（${r.tagline}）`}}),updatePhysicsParam:(e,n)=>s(i=>({physicsOverrides:{...i.physicsOverrides,[i.currentToyId]:{...i.physicsOverrides[i.currentToyId],[e]:Math.max(.05,Math.min(1,n))}}})),resetCurrentPhysics:()=>s(e=>({sandCrumbled:!1,materialPresets:{...e.materialPresets,[e.currentToyId]:vn[e.currentToyId]},physicsOverrides:{...e.physicsOverrides,[e.currentToyId]:{...Ke[e.currentToyId].defaultPhysics}}})),toggleCollect:e=>{const n=e??t().currentToyId,i=t().collection[n],r=!i.collected;s(a=>({collection:{...a.collection,[n]:{...i,collected:r,collectedAt:r?new Date().toISOString():null}},toastMessage:r?`已收藏「${Ke[n].name}」到玩具柜`:`已从收藏移除「${Ke[n].name}」`}))},recordSquish:e=>s(n=>({hasInteracted:!0,collection:{...n.collection,[e]:{...n.collection[e],squishCount:n.collection[e].squishCount+1}}})),recordCrustCrack:()=>s(e=>({collection:{...e.collection,"crispy-sweet-potato":{...e.collection["crispy-sweet-potato"],crackCount:e.collection["crispy-sweet-potato"].crackCount+1}}})),recordShardCrush:()=>s(e=>({collection:{...e.collection,"crispy-sweet-potato":{...e.collection["crispy-sweet-potato"],shardCrushCount:e.collection["crispy-sweet-potato"].shardCrushCount+1}}})),setCrustState:(e,n,i)=>s(r=>({crustPhase:e,crustIntegrity:n,remainingShards:i,packageState:r.bagged?e==="intact"?r.packageState==="PRESSED"?"PRESSED":"SEALED":"CRACKED":"UNBAGGED"})),setSandCrumbled:e=>{t().sandCrumbled!==e&&s({sandCrumbled:e})},triggerRestore:()=>s(e=>({crustPhase:"intact",crustIntegrity:1,remainingShards:0,sandCrumbled:!1,bagged:!0,packageState:"SEALED",resetSignal:e.resetSignal+1,toastMessage:"已复原完整包装与初始状态"})),markInteracted:()=>{t().hasInteracted||s({hasInteracted:!0})},setActivelyPlaying:e=>{t().isActivelyPlaying!==e&&s({isActivelyPlaying:e})},setSfxVolume:e=>s({sfxVolume:Math.max(0,Math.min(1,e))}),toggleMuted:()=>s(e=>({muted:!e.muted})),toggleAmbience:()=>s(e=>({ambienceEnabled:!e.ambienceEnabled})),toggleHaptics:()=>s(e=>({hapticsEnabled:!e.hapticsEnabled,toastMessage:e.hapticsEnabled?"已关闭触感震动":"已开启触感震动"})),toggleBagged:()=>s(e=>{if(e.bagTransitioning)return e;const n=!e.bagged;return{bagged:n,bagTransitioning:!0,packageState:n?e.crustPhase!=="intact"?"CRACKED":"SEALED":"UNBAGGED",toastMessage:n?"已重新装入透明正方形塑封袋":"正在拆开透明塑封袋"}}),setBagTransitioning:e=>{t().bagTransitioning!==e&&s({bagTransitioning:e})},setPackagePressed:e=>s(n=>{if(!n.bagged)return n;if(e)return n.packageState==="PRESSED"?n:{packageState:"PRESSED"};const i=n.crustPhase!=="intact"?"CRACKED":"SEALED";return n.packageState===i?n:{packageState:i}}),setCabinetOpen:e=>s({cabinetOpen:e,feelPanelOpen:!1,materialPanelOpen:!1,variantPanelOpen:!1,settingsOpen:!1}),setFeelPanelOpen:e=>s(n=>({feelPanelOpen:e,materialPanelOpen:!1,variantPanelOpen:!1,settingsOpen:!1,cabinetOpen:e?!1:n.cabinetOpen})),setMaterialPanelOpen:e=>s(n=>({materialPanelOpen:e,feelPanelOpen:!1,variantPanelOpen:!1,settingsOpen:!1,cabinetOpen:e?!1:n.cabinetOpen})),setVariantPanelOpen:e=>s(n=>({variantPanelOpen:e,feelPanelOpen:!1,materialPanelOpen:!1,settingsOpen:!1,cabinetOpen:e?!1:n.cabinetOpen})),setSettingsOpen:e=>s({settingsOpen:e,feelPanelOpen:!1,materialPanelOpen:!1,variantPanelOpen:!1}),closeAllPopovers:()=>s({feelPanelOpen:!1,materialPanelOpen:!1,variantPanelOpen:!1,settingsOpen:!1}),showToast:e=>s({toastMessage:e}),clearToast:()=>s({toastMessage:null})}),{name:"sweet-potato-club-v2",version:3,storage:Dl(()=>{const s=globalThis,t=new Map;return{getItem:e=>{try{if(typeof s.tt?.getStorageSync=="function"){const n=s.tt.getStorageSync(e);return typeof n=="string"&&n.length>0?(JSON.parse(n),n):null}if(typeof localStorage<"u"){const n=localStorage.getItem(e);return n?(JSON.parse(n),n):null}return t.get(e)??null}catch{try{typeof s.tt?.removeStorageSync=="function"?s.tt.removeStorageSync(e):typeof localStorage<"u"&&localStorage.removeItem(e)}catch{}return t.delete(e),null}},setItem:(e,n)=>{try{if(typeof s.tt?.setStorageSync=="function"){s.tt.setStorageSync(e,n);return}if(typeof localStorage<"u"){localStorage.setItem(e,n);return}}catch{}t.set(e,n)},removeItem:e=>{try{typeof s.tt?.removeStorageSync=="function"?s.tt.removeStorageSync(e):typeof localStorage<"u"&&localStorage.removeItem(e)}catch{}t.delete(e)}}}),migrate:s=>{const t=s??{};return{...t,materialPresets:{...vn,...t.materialPresets??{}}}},partialize:s=>({currentToyId:s.currentToyId,physicsOverrides:s.physicsOverrides,materialPresets:s.materialPresets,variantByToy:s.variantByToy,triedVariants:s.triedVariants,collection:s.collection,sfxVolume:s.sfxVolume,muted:s.muted,ambienceEnabled:s.ambienceEnabled,hapticsEnabled:s.hapticsEnabled})}));function Ts(s){let t=s>>>0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function fn(s,t,e,n,i){const r=2*Math.PI*Math.min(n,t*.44)/t,a=Math.cos(r),c=Math.sin(r)/(2*Math.max(.2,i));let l=1,h=0,d=0,u=1+c,f=-2*a,g=1-c;e==="lowpass"?(l=(1-a)*.5,h=1-a,d=(1-a)*.5):e==="highpass"?(l=(1+a)*.5,h=-(1+a),d=(1+a)*.5):(l=c,h=0,d=-c),l/=u,h/=u,d/=u,f/=u,g/=u;let v=0,m=0,p=0,M=0;for(let x=0;x<s.length;x++){const y=s[x],T=l*y+h*v+d*m-f*p-g*M;m=v,v=y,M=p,p=T,s[x]=T}}function bs(s,t=.86){let e=0;for(let n=0;n<s.length;n++){const i=Math.abs(s[n]);i>e&&(e=i)}if(e>1e-5){const n=t/e;for(let i=0;i<s.length;i++)s[i]*=n}}class B0{constructor(){C(this,"ctx",null);C(this,"outDest",null);C(this,"primaryCrackBus",null);C(this,"detachBus",null);C(this,"collisionBus",null);C(this,"bagCrumbBus",null);C(this,"crushBus",null);C(this,"plasticMuffleFilter",null);C(this,"initialCrackBank",[]);C(this,"largeDetachBank",[]);C(this,"smallCollideBank",[]);C(this,"bagCrumbBank",[]);C(this,"secondaryCrushBank",[]);C(this,"lastBankIdx",new Map);C(this,"fragmentCooldowns",new Map);C(this,"lastGlobalCollisionMs",0);C(this,"collisionsInWindow",0);C(this,"lastCrumbLandMs",0);C(this,"lastDetachMs",0);C(this,"lastCrushMs",0);C(this,"activeCrispyVoices",0);C(this,"maxCrispyVoices",6);C(this,"stage","intact");C(this,"telemetry",[])}init(t,e){this.ctx!==t&&(this.ctx=t,this.outDest=e,this.plasticMuffleFilter=t.createBiquadFilter(),this.plasticMuffleFilter.type="lowpass",this.plasticMuffleFilter.frequency.value=5200,this.plasticMuffleFilter.Q.value=.65,this.plasticMuffleFilter.connect(e),this.primaryCrackBus=t.createGain(),this.detachBus=t.createGain(),this.collisionBus=t.createGain(),this.bagCrumbBus=t.createGain(),this.crushBus=t.createGain(),this.primaryCrackBus.connect(this.plasticMuffleFilter),this.detachBus.connect(this.plasticMuffleFilter),this.collisionBus.connect(this.plasticMuffleFilter),this.bagCrumbBus.connect(this.plasticMuffleFilter),this.crushBus.connect(this.plasticMuffleFilter),this.setMixStage("intact",!0),this.bakeSampleBanks(t))}setBaggedOcclusion(t){if(!this.ctx||!this.plasticMuffleFilter)return;const e=t?4650:7200;this.plasticMuffleFilter.frequency.setTargetAtTime(e,this.ctx.currentTime,.05)}setMixStage(t,e=!1){if(this.stage=t,!this.ctx||!this.primaryCrackBus||!this.detachBus||!this.collisionBus||!this.bagCrumbBus||!this.crushBus)return;const i={intact:{primary:1,detach:.62,collide:.45,crumb:.42,crush:.85},cracking:{primary:1,detach:.68,collide:.5,crumb:.45,crush:.85},falling:{primary:.42,detach:.84,collide:.82,crumb:.78,crush:.88},crushing:{primary:.45,detach:.55,collide:.56,crumb:.52,crush:1},settled:{primary:.85,detach:.4,collide:.25,crumb:.22,crush:.92}}[t],r=this.ctx.currentTime,a=e?.005:t==="settled"?.28:.06;this.primaryCrackBus.gain.setTargetAtTime(i.primary,r,a),this.detachBus.gain.setTargetAtTime(i.detach,r,a),this.collisionBus.gain.setTargetAtTime(i.collide,r,a),this.bagCrumbBus.gain.setTargetAtTime(i.crumb,r,a),this.crushBus.gain.setTargetAtTime(i.crush,r,a)}pickVariantIndex(t,e){if(e<=1)return 0;const n=this.lastBankIdx.get(t)??-1;let i=Math.floor(Math.random()*e);return i===n&&(i=(i+1+Math.floor(Math.random()*(e-1)))%e),this.lastBankIdx.set(t,i),i}recordTelemetry(t){this.telemetry.push({...t,t:Math.round(performance.now()),stage:this.stage}),this.telemetry.length>120&&this.telemetry.shift()}getTelemetry(){return this.telemetry}clearTelemetry(){this.telemetry=[],this.fragmentCooldowns.clear()}playBuffer(t,e,n,i,r=0){if(!this.ctx||!this.outDest||this.activeCrispyVoices>=this.maxCrispyVoices)return!1;const a=this.ctx.currentTime+r,o=this.ctx.createBufferSource();o.buffer=t,o.playbackRate.value=i;const c=this.ctx.createGain();c.gain.setValueAtTime(Math.max(5e-4,Math.min(.95,n)),a),o.connect(c).connect(e),o.start(a),this.activeCrispyVoices++;const l=(t.duration/i+r)*1e3+25;return setTimeout(()=>{this.activeCrispyVoices=Math.max(0,this.activeCrispyVoices-1)},l),!0}bakeSampleBanks(t){const e=t.sampleRate;this.initialCrackBank=Array.from({length:6},(n,i)=>{const r=Ts(1013+i*97),a=.088+r()*.032,o=Math.floor(e*a),c=t.createBuffer(1,o,e),l=c.getChannelData(0),h=new Float32Array(o),d=new Float32Array(o),u=Math.floor(e*(.008+r()*.015)),f=Math.floor(e*(.022+r()*.018)),g=265+r()*145;for(let v=0;v<o;v++){const m=v/e,p=Math.min(1,m/7e-4)*Math.exp(-m/(.0085+r()*.001));if(h[v]=(r()*2-1)*p,v>=u){const M=(v-u)/e;h[v]+=(r()*2-1)*.56*Math.exp(-M/.0065)}if(v>=f&&i%2===0){const M=(v-f)/e;h[v]+=(r()*2-1)*.32*Math.exp(-M/.005)}d[v]=Math.sin(2*Math.PI*g*m*Math.exp(-m*11))*Math.exp(-m/.016)*.34}fn(h,e,"bandpass",1850+i*170,1.05),fn(h,e,"lowpass",4300,.72);for(let v=0;v<o;v++)l[v]=h[v]*.84+d[v]*.42;return bs(l,.88),c}),this.largeDetachBank=Array.from({length:5},(n,i)=>{const r=Ts(2089+i*131),a=.068+r()*.022,o=Math.floor(e*a),c=t.createBuffer(1,o,e),l=c.getChannelData(0),h=new Float32Array(o),d=Math.floor(e*(.011+r()*.014));for(let u=0;u<o;u++){const f=u/e,g=Math.min(1,f/.0012)*Math.exp(-f/.009);if(h[u]=(r()*2-1)*g*.72,u>=d){const v=(u-d)/e;h[u]+=(r()*2-1)*.45*Math.exp(-v/.0075)}l[u]=Math.sin(2*Math.PI*(620+i*75)*f)*Math.exp(-f/.007)*.14}fn(h,e,"bandpass",1480+i*145,1.35),fn(h,e,"lowpass",3600,.7);for(let u=0;u<o;u++)l[u]=h[u]*.86+l[u];return bs(l,.74),c}),this.smallCollideBank=Array.from({length:6},(n,i)=>{const r=Ts(3191+i*163),a=.032+r()*.014,o=Math.floor(e*a),c=t.createBuffer(1,o,e),l=c.getChannelData(0),h=new Float32Array(o),d=1520+i*210+r()*140,u=d*(1.58+r()*.16);for(let f=0;f<o;f++){const g=f/e,v=Math.min(1,g/5e-4)*Math.exp(-g/(.0042+r()*.0018));h[f]=(r()*2-1)*v*.82+(Math.sin(2*Math.PI*d*g)*.16+Math.sin(2*Math.PI*u*g)*.09)*Math.exp(-g/.0045)}return fn(h,e,"bandpass",2150+i*180,1.6),fn(h,e,"lowpass",4100,.75),l.set(h),bs(l,.68),c}),this.bagCrumbBank=Array.from({length:5},(n,i)=>{const r=Ts(4327+i*199),a=.11+r()*.045,o=Math.floor(e*a),c=t.createBuffer(1,o,e),l=c.getChannelData(0),h=new Float32Array(o),d=6+Math.floor(r()*6),u=[];for(let f=0;f<d;f++)u.push(Math.floor(r()*o*.72));for(let f=0;f<o;f++){const g=f/e,v=Math.sin(Math.min(1,g/a)*Math.PI)*Math.exp(-g/(a*.65));h[f]=(r()*2-1)*v*.38}for(const f of u){const g=Math.floor(e*.0045),v=.35+r()*.4;for(let m=0;m<g&&f+m<o;m++){const p=m/e;h[f+m]+=(r()*2-1)*v*Math.exp(-p/.0014)}}return fn(h,e,"bandpass",2050+i*165,1.15),fn(h,e,"lowpass",3600,.72),l.set(h),bs(l,.64),c}),this.secondaryCrushBank=Array.from({length:6},(n,i)=>{const r=Ts(5477+i*211),a=.125+r()*.04,o=Math.floor(e*a),c=t.createBuffer(1,o,e),l=c.getChannelData(0),h=new Float32Array(o),d=5+i%4,u=[];for(let f=0;f<d;f++)u.push(Math.floor(e*(f*(.009+r()*.011))));for(let f=0;f<o;f++){const g=f/e,v=Math.min(1,g/.025)*Math.exp(-g/(a*.52));h[f]=(r()*2-1)*v*.28}for(let f=0;f<u.length;f++){const g=u[f],v=Math.floor(e*(.008+r()*.006)),m=(.95-f*.11)*(.78+r()*.25);for(let p=0;p<v&&g+p<o;p++){const M=p/e;h[g+p]+=(r()*2-1)*m*Math.exp(-M/.0032)}}return fn(h,e,"bandpass",2100+i*195,1),fn(h,e,"lowpass",4500,.75),l.set(h),bs(l,.84),c})}playInitialCrack(t=.7,e=!0){if(!this.ctx||!this.primaryCrackBus||this.initialCrackBank.length===0)return;this.setBaggedOcclusion(e),this.setMixStage("cracking");const n=Math.max(.18,Math.min(1,t)),i=this.pickVariantIndex("initial",this.initialCrackBank.length),r=.94+Math.random()*.12+(1-n)*.04,a=.28+n*.34;this.playBuffer(this.initialCrackBank[i],this.primaryCrackBus,a,r)&&this.recordTelemetry({kind:"sugar-initial-crack",volume:+a.toFixed(3),intensity:+n.toFixed(3),variantIndex:i})}playMainShellBreak(t=!0){if(!this.ctx||!this.primaryCrackBus||!this.detachBus||this.initialCrackBank.length===0)return;this.setBaggedOcclusion(t),this.setMixStage("falling");const e=this.pickVariantIndex("initial",this.initialCrackBank.length),n=this.pickVariantIndex("detach",this.largeDetachBank.length),i=.56,r=.34;this.playBuffer(this.initialCrackBank[e],this.primaryCrackBus,i,.92+Math.random()*.08,0),this.playBuffer(this.largeDetachBank[n],this.detachBus,r,.96+Math.random()*.1,.022),this.recordTelemetry({kind:"sugar-main-break",volume:i,intensity:1,variantIndex:e})}playLargeFragmentDetach(t,e=!0,n){if(!this.ctx||!this.detachBus||this.largeDetachBank.length===0)return;const i=performance.now();if(i-this.lastDetachMs<42)return;this.lastDetachMs=i,this.setBaggedOcclusion(e);const r=Math.max(.25,Math.min(1,t)),a=this.pickVariantIndex("detach",this.largeDetachBank.length),o=1.08-r*.18+(Math.random()-.5)*.08,c=.14+r*.16;this.playBuffer(this.largeDetachBank[a],this.detachBus,c,o)&&this.recordTelemetry({kind:"fragment-detach",volume:+c.toFixed(3),intensity:+r.toFixed(3),variantIndex:a,fragmentId:n})}playFragmentCollision(t){if(!this.ctx||!this.collisionBus||!this.bagCrumbBus||this.smallCollideBank.length===0)return;const e=t.surface==="shard"?.28:.24;if(t.collisionVelocity<e)return;const n=performance.now(),i=t.fragmentSize>.55?105:145,r=this.fragmentCooldowns.get(t.fragmentId)??0;if(n-r<i)return;if(n-this.lastGlobalCollisionMs<28){if(this.collisionsInWindow++,this.collisionsInWindow>1)return}else this.collisionsInWindow=0;this.fragmentCooldowns.set(t.fragmentId,n),this.lastGlobalCollisionMs=n,this.setBaggedOcclusion(t.bagged);const a=Math.min(1,(t.collisionVelocity-e)/1.9),o=Math.min(1,.35+Math.pow(Math.max(.05,t.fragmentMass),.35)*.65),c=Math.max(.2,Math.min(1,t.fragmentSize)),l=Math.min(1,a*(.45+.55*c)*o);if(l<.06)return;const h=this.pickVariantIndex("collide",this.smallCollideBank.length),d=1.16-c*.28+(Math.random()-.5)*.09,f=(t.surface==="bag-wall"?.14:t.surface==="bag-floor"?.18:.22)*l;if(this.playBuffer(this.smallCollideBank[h],this.collisionBus,f,d)&&this.recordTelemetry({kind:"fragment-collision",volume:+f.toFixed(3),intensity:+l.toFixed(3),variantIndex:h,fragmentId:t.fragmentId,velocity:+t.collisionVelocity.toFixed(3)}),t.bagged&&(t.surface==="bag-floor"||t.surface==="bag-wall")&&n-this.lastCrumbLandMs>65){this.lastCrumbLandMs=n;const g=this.pickVariantIndex("crumb",this.bagCrumbBank.length);this.playBuffer(this.bagCrumbBank[g],this.bagCrumbBus,Math.min(.16,f*.72),.95+Math.random()*.12)}}playBagCrumbLanding(t,e=.5,n=!0){if(!this.ctx||!this.bagCrumbBus||this.bagCrumbBank.length===0||t<.26)return;const i=performance.now();if(i-this.lastCrumbLandMs<58)return;this.lastCrumbLandMs=i,this.setBaggedOcclusion(n);const r=Math.min(1,(t-.26)/1.8),a=Math.min(1,r*(.45+Math.min(1,e)*.55)),o=this.pickVariantIndex("crumb",this.bagCrumbBank.length),c=.94+Math.random()*.14,l=(n?.15:.12)*a;this.playBuffer(this.bagCrumbBank[o],this.bagCrumbBus,l,c)&&this.recordTelemetry({kind:"bag-crumb-landing",volume:+l.toFixed(3),intensity:+a.toFixed(3),variantIndex:o,velocity:+t.toFixed(3)})}playSecondaryCrush(t,e=.75,n=!0){if(!this.ctx||!this.crushBus||!this.bagCrumbBus||this.secondaryCrushBank.length===0)return;const i=performance.now();if(i-this.lastCrushMs<52)return;this.lastCrushMs=i,this.setBaggedOcclusion(n),this.setMixStage("crushing");const r=Math.max(.2,Math.min(1,e)),a=this.pickVariantIndex("crush",this.secondaryCrushBank.length),c=(t===0?.92:t===1?1.04:1.15)+(Math.random()-.5)*.08,l=(t===0?.34:.26)*(.65+r*.35);this.playBuffer(this.secondaryCrushBank[a],this.crushBus,l,c)&&this.recordTelemetry({kind:"secondary-crush",volume:+l.toFixed(3),intensity:+r.toFixed(3),variantIndex:a});const h=this.pickVariantIndex("crumb",this.bagCrumbBank.length);this.playBuffer(this.bagCrumbBank[h],this.bagCrumbBus,.11*r,1+Math.random()*.1,.038)}playBagCrumbSweep(t=.5,e=!0){if(!this.ctx||!this.bagCrumbBus||this.bagCrumbBank.length===0)return;const n=performance.now();if(n-this.lastCrumbLandMs<75)return;this.lastCrumbLandMs=n,this.setBaggedOcclusion(e);const i=Math.max(.12,Math.min(1,t)),r=this.pickVariantIndex("crumb",this.bagCrumbBank.length),a=.13*i;this.playBuffer(this.bagCrumbBank[r],this.bagCrumbBus,a,.96+i*.12)&&this.recordTelemetry({kind:"bag-rustle",volume:+a.toFixed(3),intensity:+i.toFixed(3),variantIndex:r})}}const O0={"soft-dough":"slow-foam","crispy-wax":"slow-foam",jelly:"bouncy-jelly",slime:"stretchy-slime",mochi:"mochi-dough",cream:"whipped-cream",sand:"kinetic-sand",crystal:"crystal-putty",mousse:"cloud-mousse"};class z0{constructor(){C(this,"ctx",null);C(this,"outBus",null);C(this,"materialGain",null);C(this,"buffers",null);C(this,"activePresetId","slow-foam");C(this,"stepIdx",0);C(this,"lastChannelMs",new Map);C(this,"eventLog",[])}init(t,e,n){this.ctx=t,this.buffers=n,this.materialGain=t.createGain(),this.materialGain.gain.value=1,this.materialGain.connect(e),this.outBus=this.materialGain}setActiveMaterial(t){if(this.activePresetId!==t&&(this.activePresetId=t,this.ctx&&this.materialGain)){const e=this.ctx.currentTime;this.materialGain.gain.cancelScheduledValues(e),this.materialGain.gain.setTargetAtTime(.84,e,.015),this.materialGain.gain.setTargetAtTime(1,e+.035,.035)}}resolvePresetId(t){return t in Fe?t:O0[t]??"slow-foam"}canFire(t,e){const n=performance.now(),i=this.lastChannelMs.get(t)??0;return n-i<e?!1:(this.lastChannelMs.set(t,n),!0)}nextJitter(t=.18){this.stepIdx=(this.stepIdx+1)%17;const e=this.stepIdx*.6180339887%1-.5,n=(Math.random()-.5)*.34;return 1+(e+n)*t}spawnNoise(t,e,n=0){if(!this.ctx)return null;const i=this.ctx.createBufferSource();i.buffer=t,i.loop=!0;const r=Math.random()*Math.max(.08,t.duration-e-.02);return i.start(this.ctx.currentTime+n,r,e),i}logEvent(t,e,n,i,r){this.eventLog.push({t:Math.round(performance.now()),presetId:t,action:e,force:+n.toFixed(2),centerFreqHz:Math.round(i),peakGain:+r.toFixed(3)}),this.eventLog.length>160&&this.eventLog.shift()}getTelemetry(){return[...this.eventLog]}clearTelemetry(){this.eventLog.length=0}playPress(t,e,n){if(!this.ctx||!this.outBus||!this.buffers||!this.canFire(`press-${t}`,75))return;const i=this.ctx,r=this.outBus,a=i.currentTime,o=Math.max(.14,Math.min(1,e)),c=o>=.56,l=c?"heavy-press":"light-press",h=Fe[t],d=h.audioProfile.loudnessTrim,u=h.audioProfile.pitchBias*this.nextJitter(.2);if(t==="slow-foam"){const f=c?.3+o*.14:.19;n(f);const g=this.spawnNoise(this.buffers.brown,f),v=i.createBiquadFilter();v.type="bandpass";const m=(c?185:260)*u;v.Q.value=c?1.45:1.85,v.frequency.setValueAtTime(m,a),v.frequency.exponentialRampToValueAtTime(m*(c?1.55:1.25),a+f*.38),v.frequency.exponentialRampToValueAtTime(m*.68,a+f);const p=i.createGain(),M=(c?.25:.17)*(.55+o*.45)*d;p.gain.setValueAtTime(8e-4,a),p.gain.linearRampToValueAtTime(M,a+.035),p.gain.exponentialRampToValueAtTime(8e-4,a+f),g.connect(v).connect(p).connect(r);const x=this.spawnNoise(this.buffers.pink,f*.85),y=i.createBiquadFilter();y.type="bandpass",y.frequency.value=(c?620:820)*u,y.Q.value=1.9;const T=i.createGain();T.gain.setValueAtTime(5e-4,a),T.gain.linearRampToValueAtTime(M*.28,a+.04),T.gain.exponentialRampToValueAtTime(6e-4,a+f*.85),x.connect(y).connect(T).connect(r),this.logEvent(t,l,o,m,M)}else if(t==="bouncy-jelly"){const f=c?.34:.22;n(f);const g=this.spawnNoise(this.buffers.pink,.065),v=i.createBiquadFilter();v.type="bandpass",v.frequency.value=(c?1180:1420)*u,v.Q.value=2.4;const m=i.createGain();m.gain.setValueAtTime(8e-4,a),m.gain.linearRampToValueAtTime(.11*o*d,a+.008),m.gain.exponentialRampToValueAtTime(8e-4,a+.062),g.connect(v).connect(m).connect(r);const p=i.createOscillator(),M=i.createOscillator(),x=i.createGain();p.type="sine";const y=(c?168:212)*u;p.frequency.setValueAtTime(y*.86,a),p.frequency.exponentialRampToValueAtTime(y*1.16,a+.065),p.frequency.exponentialRampToValueAtTime(y*.92,a+f),M.frequency.value=c?16:19,x.gain.setValueAtTime((c?24:13)*o,a),x.gain.exponentialRampToValueAtTime(.9,a+f),M.connect(x).connect(p.frequency);const T=(c?.22:.15)*d,S=i.createGain();S.gain.setValueAtTime(8e-4,a),S.gain.linearRampToValueAtTime(T,a+.014),S.gain.exponentialRampToValueAtTime(8e-4,a+f),p.connect(S).connect(r),p.start(a),M.start(a),p.stop(a+f+.02),M.stop(a+f+.02),this.logEvent(t,l,o,y,T)}else if(t==="stretchy-slime"){const f=c?.28:.18;n(f);const g=this.spawnNoise(this.buffers.pink,f),v=i.createBiquadFilter();v.type="bandpass";const m=(c?520:780)*u;v.Q.value=c?3.2:4.1,v.frequency.setValueAtTime(m,a),v.frequency.exponentialRampToValueAtTime(m*(c?1.85:1.45),a+f*.48),v.frequency.exponentialRampToValueAtTime(m*.72,a+f);const p=(c?.21:.15)*d,M=i.createGain();M.gain.setValueAtTime(8e-4,a),M.gain.linearRampToValueAtTime(p,a+.025),M.gain.exponentialRampToValueAtTime(8e-4,a+f),g.connect(v).connect(M).connect(r);const x=i.createOscillator();x.type="triangle",x.frequency.setValueAtTime(420*u,a+.015),x.frequency.exponentialRampToValueAtTime(760*u,a+.052);const y=i.createGain();y.gain.setValueAtTime(5e-4,a+.015),y.gain.linearRampToValueAtTime(.065*o*d,a+.024),y.gain.exponentialRampToValueAtTime(6e-4,a+.058),x.connect(y).connect(r),x.start(a+.015),x.stop(a+.065),this.logEvent(t,l,o,m,p)}else if(t==="mochi-dough"){const f=c?.25:.16;n(f);const g=this.spawnNoise(this.buffers.brown,f),v=i.createBiquadFilter();v.type="bandpass";const m=(c?250:340)*u;v.Q.value=1.9,v.frequency.setValueAtTime(m,a),v.frequency.exponentialRampToValueAtTime(m*1.48,a+f*.36),v.frequency.exponentialRampToValueAtTime(m*.74,a+f);const p=(c?.23:.16)*d,M=i.createGain();M.gain.setValueAtTime(8e-4,a),M.gain.linearRampToValueAtTime(p,a+.02),M.gain.exponentialRampToValueAtTime(8e-4,a+f),g.connect(v).connect(M).connect(r);const x=i.createOscillator();x.type="sine",x.frequency.setValueAtTime((c?118:148)*u,a),x.frequency.exponentialRampToValueAtTime(76*u,a+.11);const y=i.createGain();y.gain.setValueAtTime(8e-4,a),y.gain.linearRampToValueAtTime(p*.65,a+.012),y.gain.exponentialRampToValueAtTime(8e-4,a+.12),x.connect(y).connect(r),x.start(a),x.stop(a+.13),this.logEvent(t,l,o,m,p)}else if(t==="whipped-cream"){const f=c?.32:.2;n(f);const g=this.spawnNoise(this.buffers.pink,f),v=i.createBiquadFilter();v.type="bandpass";const m=(c?310:480)*u;v.Q.value=1.65,v.frequency.setValueAtTime(m,a),v.frequency.exponentialRampToValueAtTime(m*1.4,a+f*.42),v.frequency.exponentialRampToValueAtTime(m*.62,a+f);const p=(c?.24:.16)*d,M=i.createGain();M.gain.setValueAtTime(8e-4,a),M.gain.linearRampToValueAtTime(p,a+.042),M.gain.exponentialRampToValueAtTime(8e-4,a+f),g.connect(v).connect(M).connect(r);const x=this.spawnNoise(this.buffers.brown,f*.9),y=i.createBiquadFilter();y.type="lowpass",y.frequency.value=c?260:340;const T=i.createGain();T.gain.setValueAtTime(6e-4,a),T.gain.linearRampToValueAtTime(p*.55,a+.04),T.gain.exponentialRampToValueAtTime(6e-4,a+f*.9),x.connect(y).connect(T).connect(r),this.logEvent(t,l,o,m,p)}else if(t==="kinetic-sand"){const f=c?.28:.18;n(f);const g=this.spawnNoise(this.buffers.pink,f),v=i.createBiquadFilter();v.type="bandpass";const m=(c?1480:2150)*u;v.Q.value=c?1.3:1.75,v.frequency.setValueAtTime(m,a),v.frequency.exponentialRampToValueAtTime(m*1.45,a+f*.45),v.frequency.exponentialRampToValueAtTime(m*.72,a+f);const p=(c?.22:.15)*d,M=i.createGain();if(M.gain.setValueAtTime(6e-4,a),M.gain.linearRampToValueAtTime(p,a+.022),M.gain.exponentialRampToValueAtTime(8e-4,a+f),g.connect(v).connect(M).connect(r),c){const y=this.spawnNoise(this.buffers.brown,f*.85),T=i.createBiquadFilter();T.type="bandpass",T.frequency.value=340*u,T.Q.value=1.4;const S=i.createGain();S.gain.setValueAtTime(6e-4,a),S.gain.linearRampToValueAtTime(p*.55,a+.03),S.gain.exponentialRampToValueAtTime(6e-4,a+f*.85),y.connect(T).connect(S).connect(r)}const x=c?6:3;for(let y=0;y<x;y++){const T=y*(.015+Math.random()*.016),S=.01+Math.random()*.008,P=this.spawnNoise(this.buffers.white,S,T),D=i.createBiquadFilter();D.type="bandpass",D.frequency.value=(2600+Math.random()*1900)*u,D.Q.value=3.2;const b=i.createGain();b.gain.setValueAtTime(4e-4,a+T),b.gain.linearRampToValueAtTime(p*.42,a+T+.002),b.gain.exponentialRampToValueAtTime(5e-4,a+T+S),P.connect(D).connect(b).connect(r)}this.logEvent(t,l,o,m,p)}else if(t==="crystal-putty"){const f=c?.25:.16;n(f);const g=this.spawnNoise(this.buffers.pink,f),v=i.createBiquadFilter();v.type="bandpass";const m=(c?960:1480)*u;v.Q.value=3.4,v.frequency.setValueAtTime(m,a),v.frequency.exponentialRampToValueAtTime(m*1.38,a+f*.35),v.frequency.exponentialRampToValueAtTime(m*.85,a+f);const p=(c?.2:.14)*d,M=i.createGain();M.gain.setValueAtTime(6e-4,a),M.gain.linearRampToValueAtTime(p,a+.016),M.gain.exponentialRampToValueAtTime(8e-4,a+f),g.connect(v).connect(M).connect(r);const x=i.createOscillator();x.type="sine",x.frequency.setValueAtTime((c?620:880)*u,a),x.frequency.exponentialRampToValueAtTime((c?740:1020)*u,a+.07);const y=i.createGain();y.gain.setValueAtTime(5e-4,a),y.gain.linearRampToValueAtTime(p*.26,a+.012),y.gain.exponentialRampToValueAtTime(6e-4,a+.09),x.connect(y).connect(r),x.start(a),x.stop(a+.1),this.logEvent(t,l,o,m,p)}else{const f=c?.36:.24;n(f);const g=this.spawnNoise(this.buffers.pink,f),v=i.createBiquadFilter();v.type="bandpass";const m=(c?420:660)*u;v.Q.value=1.1,v.frequency.setValueAtTime(m,a),v.frequency.exponentialRampToValueAtTime(m*1.24,a+f*.45),v.frequency.exponentialRampToValueAtTime(m*.72,a+f);const p=(c?.22:.15)*d,M=i.createGain();M.gain.setValueAtTime(6e-4,a),M.gain.linearRampToValueAtTime(p,a+.06),M.gain.exponentialRampToValueAtTime(8e-4,a+f),g.connect(v).connect(M).connect(r),this.logEvent(t,l,o,m,p)}}playDrag(t,e,n){if(!this.ctx||!this.outBus||!this.buffers||!this.canFire(`drag-${t}`,108))return;const i=this.ctx,r=this.outBus,a=i.currentTime,o=Math.max(.16,Math.min(1,e)),c=Fe[t],l=c.audioProfile.loudnessTrim,h=c.audioProfile.pitchBias*this.nextJitter(.18),d=t==="cloud-mousse"||t==="slow-foam"?.18:.14;n(d);const f={"slow-foam":{buf:"brown",f0:230,f1:360,q:1.5,gain:.14},"bouncy-jelly":{buf:"pink",f0:820,f1:1120,q:3.1,gain:.12},"stretchy-slime":{buf:"pink",f0:980,f1:1620,q:4.2,gain:.16},"mochi-dough":{buf:"brown",f0:330,f1:520,q:2,gain:.14},"whipped-cream":{buf:"pink",f0:440,f1:680,q:1.7,gain:.13},"kinetic-sand":{buf:"pink",f0:1950,f1:3100,q:1.5,gain:.16},"crystal-putty":{buf:"pink",f0:1380,f1:1980,q:3.4,gain:.13},"cloud-mousse":{buf:"pink",f0:560,f1:780,q:1.15,gain:.12}}[t],g=this.spawnNoise(this.buffers[f.buf],d),v=i.createBiquadFilter();v.type="bandpass",v.Q.value=f.q;const m=f.f0*h;v.frequency.setValueAtTime(m,a),v.frequency.exponentialRampToValueAtTime(f.f1*(.85+o*.35)*h,a+d);const p=f.gain*(.45+o*.55)*l,M=i.createGain();if(M.gain.setValueAtTime(8e-4,a),M.gain.linearRampToValueAtTime(p,a+.028),M.gain.exponentialRampToValueAtTime(8e-4,a+d),g.connect(v).connect(M).connect(r),t==="bouncy-jelly"){const x=i.createOscillator();x.type="sine",x.frequency.setValueAtTime(190*h,a),x.frequency.exponentialRampToValueAtTime(245*h,a+d);const y=i.createGain();y.gain.setValueAtTime(5e-4,a),y.gain.linearRampToValueAtTime(.055*o*l,a+.02),y.gain.exponentialRampToValueAtTime(6e-4,a+d),x.connect(y).connect(r),x.start(a),x.stop(a+d+.01)}this.logEvent(t,"drag",o,m,p)}playSlimeSnap(t=.7,e){if(!this.ctx||!this.outBus||!this.buffers||!this.canFire("slime-snap",95))return;const n=this.ctx,i=this.outBus,r=n.currentTime,a=Math.max(.2,Math.min(1,t)),o=this.nextJitter(.22),c=Fe["stretchy-slime"].audioProfile.loudnessTrim,l=.075;e(l);const h=n.createOscillator();h.type="sine";const d=640*o;h.frequency.setValueAtTime(d,r),h.frequency.exponentialRampToValueAtTime(1380*o,r+.042);const u=.11*a*c,f=n.createGain();f.gain.setValueAtTime(6e-4,r),f.gain.linearRampToValueAtTime(u,r+.008),f.gain.exponentialRampToValueAtTime(6e-4,r+l),h.connect(f).connect(i),h.start(r),h.stop(r+l+.01),this.logEvent("stretchy-slime","slime-snap",a,d,u)}playSandReshape(t){if(!this.ctx||!this.outBus||!this.buffers||!this.canFire("sand-reshape",220))return;const e=this.ctx,n=this.outBus,i=e.currentTime,r=.42,a=Fe["kinetic-sand"].audioProfile.loudnessTrim;t(r);const o=this.spawnNoise(this.buffers.pink,r),c=e.createBiquadFilter();c.type="bandpass",c.Q.value=1.6,c.frequency.setValueAtTime(2400,i),c.frequency.exponentialRampToValueAtTime(1150,i+r);const l=.16*a,h=e.createGain();h.gain.setValueAtTime(6e-4,i),h.gain.linearRampToValueAtTime(l,i+.08),h.gain.exponentialRampToValueAtTime(8e-4,i+r),o.connect(c).connect(h).connect(n),this.logEvent("kinetic-sand","sand-reshape",.7,1750,l)}playRelease(t,e,n){if(!this.ctx||!this.outBus||!this.buffers||e<.06||!this.canFire(`release-${t}`,100))return;const i=this.ctx,r=this.outBus,a=i.currentTime,o=Math.min(1,Math.max(.15,e)),c=Fe[t],l=c.audioProfile.loudnessTrim,h=c.audioProfile.pitchBias*this.nextJitter(.15);if(t==="bouncy-jelly"){n(.35);const u=i.createOscillator(),f=i.createOscillator(),g=i.createGain();u.type="sine";const v=218*h;u.frequency.setValueAtTime(v,a),u.frequency.exponentialRampToValueAtTime(v*1.32,a+.075),u.frequency.exponentialRampToValueAtTime(v*.94,a+.35),f.frequency.value=18,g.gain.setValueAtTime(26*o,a),g.gain.exponentialRampToValueAtTime(.8,a+.35),f.connect(g).connect(u.frequency);const m=.16*o*l,p=i.createGain();p.gain.setValueAtTime(8e-4,a),p.gain.linearRampToValueAtTime(m,a+.018),p.gain.exponentialRampToValueAtTime(8e-4,a+.35),u.connect(p).connect(r),u.start(a),f.start(a),u.stop(a+.35+.02),f.stop(a+.35+.02),this.logEvent(t,"release",o,v,m)}else if(t==="crystal-putty"){n(.24);const u=i.createOscillator();u.type="sine";const f=360*h;u.frequency.setValueAtTime(f,a),u.frequency.exponentialRampToValueAtTime(f*1.22,a+.055),u.frequency.exponentialRampToValueAtTime(f*.98,a+.24);const g=.11*o*l,v=i.createGain();v.gain.setValueAtTime(6e-4,a),v.gain.linearRampToValueAtTime(g,a+.016),v.gain.exponentialRampToValueAtTime(6e-4,a+.24),u.connect(v).connect(r),u.start(a),u.stop(a+.24+.02),this.logEvent(t,"release",o,f,g)}else if(t==="kinetic-sand"){n(.2);const u=this.spawnNoise(this.buffers.pink,.2),f=i.createBiquadFilter();f.type="bandpass";const g=2100*h;f.Q.value=1.8,f.frequency.setValueAtTime(g,a),f.frequency.exponentialRampToValueAtTime(g*.62,a+.2);const v=.11*o*l,m=i.createGain();m.gain.setValueAtTime(5e-4,a),m.gain.linearRampToValueAtTime(v,a+.024),m.gain.exponentialRampToValueAtTime(6e-4,a+.2),u.connect(f).connect(m).connect(r),this.logEvent(t,"release",o,g,v)}else if(t==="stretchy-slime"){n(.3);const u=this.spawnNoise(this.buffers.pink,.3),f=i.createBiquadFilter();f.type="bandpass";const g=740*h;f.Q.value=3.4,f.frequency.setValueAtTime(g,a),f.frequency.exponentialRampToValueAtTime(g*.56,a+.3);const v=.12*o*l,m=i.createGain();m.gain.setValueAtTime(6e-4,a),m.gain.linearRampToValueAtTime(v,a+.045),m.gain.exponentialRampToValueAtTime(6e-4,a+.3),u.connect(f).connect(m).connect(r),this.logEvent(t,"release",o,g,v)}else if(t==="mochi-dough"){n(.22);const u=this.spawnNoise(this.buffers.brown,.22),f=i.createBiquadFilter();f.type="bandpass";const g=260*h;f.Q.value=1.9,f.frequency.setValueAtTime(g,a),f.frequency.exponentialRampToValueAtTime(g*1.42,a+.22);const v=.12*o*l,m=i.createGain();m.gain.setValueAtTime(6e-4,a),m.gain.linearRampToValueAtTime(v,a+.032),m.gain.exponentialRampToValueAtTime(6e-4,a+.22),u.connect(f).connect(m).connect(r),this.logEvent(t,"release",o,g,v)}else if(t==="whipped-cream"){n(.2);const u=this.spawnNoise(this.buffers.pink,.2),f=i.createBiquadFilter();f.type="bandpass";const g=380*h;f.Q.value=1.6,f.frequency.setValueAtTime(g,a),f.frequency.exponentialRampToValueAtTime(g*1.25,a+.2);const v=.095*o*l,m=i.createGain();m.gain.setValueAtTime(6e-4,a),m.gain.linearRampToValueAtTime(v,a+.04),m.gain.exponentialRampToValueAtTime(6e-4,a+.2),u.connect(f).connect(m).connect(r),this.logEvent(t,"release",o,g,v)}else if(t==="cloud-mousse"){n(.4);const u=this.spawnNoise(this.buffers.pink,.4),f=i.createBiquadFilter();f.type="bandpass";const g=520*h;f.Q.value=1.1,f.frequency.setValueAtTime(g,a),f.frequency.exponentialRampToValueAtTime(g*1.48,a+.4);const v=.115*o*l,m=i.createGain();m.gain.setValueAtTime(5e-4,a),m.gain.linearRampToValueAtTime(v,a+.09),m.gain.exponentialRampToValueAtTime(6e-4,a+.4),u.connect(f).connect(m).connect(r),this.logEvent(t,"release",o,g,v)}else{n(.38);const u=this.spawnNoise(this.buffers.pink,.38),f=i.createBiquadFilter();f.type="bandpass";const g=240*h;f.Q.value=1.55,f.frequency.setValueAtTime(g,a),f.frequency.exponentialRampToValueAtTime(g*1.9,a+.38);const v=.125*o*l,m=i.createGain();m.gain.setValueAtTime(5e-4,a),m.gain.linearRampToValueAtTime(v,a+.075),m.gain.exponentialRampToValueAtTime(6e-4,a+.38),u.connect(f).connect(m).connect(r),this.logEvent(t,"release",o,g,v)}}}class V0{constructor(){C(this,"ctx",null);C(this,"masterGain",null);C(this,"sfxBus",null);C(this,"warmthShelf",null);C(this,"crispyInitialized",!1);C(this,"bagBus",null);C(this,"reverbNode",null);C(this,"reverbGain",null);C(this,"whiteBuf",null);C(this,"pinkBuf",null);C(this,"brownBuf",null);C(this,"ambienceNodes",null);C(this,"volume",.82);C(this,"muted",!1);C(this,"ambienceEnabled",!1);C(this,"hapticsEnabled",!0);C(this,"activeVoices",0);C(this,"maxVoices",14);C(this,"lastTriggerTimes",new Map);C(this,"variationStep",0);C(this,"crispyEngine",new B0);C(this,"materialAudio",new z0);C(this,"materialLog",[])}ensureContext(){const t=globalThis;if(!this.ctx){if(typeof t.tt?.createWebAudioContext=="function")try{this.ctx=t.tt.createWebAudioContext()}catch{this.ctx=null}if(!this.ctx){const a=t.AudioContext||t.webkitAudioContext;if(!a)return null;this.ctx=new a}this.masterGain=this.ctx.createGain(),this.masterGain.gain.value=this.muted?0:this.volume,this.masterGain.connect(this.ctx.destination);let e=this.masterGain;if(typeof this.ctx.createDynamicsCompressor=="function")try{const a=this.ctx.createDynamicsCompressor();a.threshold.value=-16,a.knee.value=20,a.ratio.value=7,a.attack.value=.0025,a.release.value=.16,a.connect(this.masterGain),e=a}catch{e=this.masterGain}const n=this.ctx.createBiquadFilter();n.type="highshelf",n.frequency.value=6800,n.gain.value=-3.8,this.warmthShelf=n,n.connect(e),this.sfxBus=this.ctx.createGain(),this.sfxBus.gain.value=.96,this.bagBus=this.ctx.createGain(),this.bagBus.gain.value=.48,this.sfxBus.connect(n),this.bagBus.connect(n);const i=this.ctx,r=this.sfxBus;setTimeout(()=>{if(!(this.ctx!==i||this.reverbNode)&&typeof i.createConvolver=="function")try{this.reverbNode=i.createConvolver(),this.reverbNode.buffer=this.createRoomImpulse(i,.34,3.6),this.reverbGain=i.createGain(),this.reverbGain.gain.value=.12,r.connect(this.reverbNode),this.reverbNode.connect(this.reverbGain),this.reverbGain.connect(n)}catch{this.reverbNode=null,this.reverbGain=null}},120),this.buildNoiseBuffers(this.ctx),this.whiteBuf&&this.pinkBuf&&this.brownBuf&&this.materialAudio.init(this.ctx,this.sfxBus,{white:this.whiteBuf,pink:this.pinkBuf,brown:this.brownBuf}),this.ambienceEnabled&&this.startAmbience()}return this.ctx.state==="suspended"&&this.ctx.resume(),this.ctx}buildNoiseBuffers(t){const e=t.sampleRate*2;this.whiteBuf=t.createBuffer(1,e,t.sampleRate),this.pinkBuf=t.createBuffer(1,e,t.sampleRate),this.brownBuf=t.createBuffer(1,e,t.sampleRate);const n=this.whiteBuf.getChannelData(0),i=this.pinkBuf.getChannelData(0),r=this.brownBuf.getChannelData(0);let a=0,o=0,c=0,l=0,h=0,d=0,u=0,f=0;for(let g=0;g<e;g++){const v=Math.random()*2-1;n[g]=v,a=.99886*a+v*.0555179,o=.99332*o+v*.0750759,c=.969*c+v*.153852,l=.8665*l+v*.3104856,h=.55*h+v*.5329522,d=-.7616*d-v*.016898,i[g]=(a+o+c+l+h+d+u+v*.5362)*.11,u=v*.115926,f=(f+.025*v)/1.025,r[g]=f*3.4}}createRoomImpulse(t,e,n){const i=Math.floor(t.sampleRate*e),r=t.createBuffer(2,i,t.sampleRate);for(let a=0;a<2;a++){const o=r.getChannelData(a);for(let c=0;c<i;c++){const l=Math.pow(1-c/i,n);o[c]=(Math.random()*2-1)*l*.55}}return r}setVolume(t){this.volume=Math.max(0,Math.min(1,t)),this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(this.muted?0:this.volume,this.ctx.currentTime,.03)}setMuted(t){this.muted=t,this.masterGain&&this.ctx&&this.masterGain.gain.setTargetAtTime(this.muted?0:this.volume,this.ctx.currentTime,.03)}suspend(){this.ctx&&typeof this.ctx.suspend=="function"&&this.ctx.state==="running"&&this.ctx.suspend().catch(()=>{})}resume(){this.ctx&&typeof this.ctx.resume=="function"&&this.ctx.state!=="running"&&this.ctx.resume().catch(()=>{})}setAmbienceEnabled(t){this.ambienceEnabled=t,t?this.ctx&&this.startAmbience():this.stopAmbience()}setHapticsEnabled(t){if(this.hapticsEnabled=t,!t&&typeof navigator<"u"&&typeof navigator.vibrate=="function")try{navigator.vibrate(0)}catch{}}startAmbience(){if(!this.ctx||!this.masterGain||this.ambienceNodes)return;const t=this.ctx.currentTime,e=this.ctx.createGain();e.gain.setValueAtTime(1e-4,t),e.gain.linearRampToValueAtTime(.045,t+1.4);const n=this.ctx.createBiquadFilter();n.type="lowpass",n.frequency.value=420;const r=[174.61,220,261.63,329.63].map((a,o)=>{const c=this.ctx.createOscillator();return c.type=o%2===0?"sine":"triangle",c.frequency.value=a,c.detune.value=(o-1.5)*4,c.connect(n),c.start(t),c});n.connect(e),e.connect(this.masterGain),this.ambienceNodes={oscs:r,gain:e}}stopAmbience(){if(!this.ambienceNodes||!this.ctx)return;const{oscs:t,gain:e}=this.ambienceNodes,n=this.ctx.currentTime;e.gain.cancelScheduledValues(n),e.gain.setTargetAtTime(1e-4,n,.2),setTimeout(()=>{t.forEach(i=>{try{i.stop(),i.disconnect()}catch{}}),e.disconnect()},550),this.ambienceNodes=null}canTrigger(t,e){if(this.muted||this.activeVoices>=this.maxVoices)return!1;const n=performance.now(),i=this.lastTriggerTimes.get(t)??0;return n-i<e?!1:(this.lastTriggerTimes.set(t,n),!0)}trackVoice(t){this.activeVoices++,setTimeout(()=>{this.activeVoices=Math.max(0,this.activeVoices-1)},t*1e3+30)}spawnNoise(t,e,n,i=0){const r=t.createBufferSource();r.buffer=e,r.loop=!0;const a=Math.random()*Math.max(.1,e.duration-n);return r.start(t.currentTime+i,a,n),r}nextPitchJitter(t=.16){this.variationStep=(this.variationStep+1)%13;const e=this.variationStep*.6180339887%1-.5,n=(Math.random()-.5)*.35;return 1+(e+n)*t}setActiveMaterialProfile(t){this.materialAudio.setActiveMaterial(t)}playSquish(t,e=.65){if(this.muted||this.activeVoices>=this.maxVoices)return;const n=this.ensureContext();if(!n||!this.sfxBus||!this.brownBuf||!this.pinkBuf||!this.whiteBuf)return;const i=Math.max(.14,Math.min(1,e));if(t==="crispy-wax"){if(!this.canTrigger("squish-crispy-wax",78))return;const a=n.currentTime,o=this.nextPitchJitter(.2);this.materialLog.push({t:Math.round(performance.now()),action:"squish",material:"crispy-wax",force:+i.toFixed(2)}),this.materialLog.length>80&&this.materialLog.shift(),this.trackVoice(.075);const l=this.spawnNoise(n,this.pinkBuf,.036),h=n.createBiquadFilter();h.type="bandpass",h.frequency.value=(1350+i*480)*o,h.Q.value=2.1;const d=n.createGain();d.gain.setValueAtTime(.16*i,a),d.gain.exponentialRampToValueAtTime(.001,a+.042),l.connect(h).connect(d).connect(this.sfxBus);const u=n.createOscillator();u.type="sine",u.frequency.setValueAtTime(145*o,a),u.frequency.exponentialRampToValueAtTime(78*o,a+.055);const f=n.createGain();f.gain.setValueAtTime(.09*i,a),f.gain.exponentialRampToValueAtTime(.001,a+.065),u.connect(f).connect(this.sfxBus),u.start(a),u.stop(a+.07);return}const r=this.materialAudio.resolvePresetId(t);this.materialAudio.playPress(r,i,a=>this.trackVoice(a))}playStretch(t,e){if(this.muted||this.activeVoices>=this.maxVoices||!this.ensureContext())return;const i=this.materialAudio.resolvePresetId(t);this.materialAudio.playDrag(i,e,r=>this.trackVoice(r))}playSlimeSnap(t=.7){this.muted||this.activeVoices>=this.maxVoices||!this.ensureContext()||this.materialAudio.playSlimeSnap(t,n=>this.trackVoice(n))}playSandReshape(){this.muted||this.activeVoices>=this.maxVoices||!this.ensureContext()||this.materialAudio.playSandReshape(e=>this.trackVoice(e))}playRelease(t,e){if(this.muted||this.activeVoices>=this.maxVoices||!this.ensureContext())return;const i=this.materialAudio.resolvePresetId(t);this.materialAudio.playRelease(i,e,r=>this.trackVoice(r))}ensureCrispyReady(){const t=this.ensureContext();return!t||!this.warmthShelf?!1:(this.crispyInitialized||(this.crispyEngine.init(t,this.warmthShelf),this.crispyInitialized=!0),!0)}playCrustCrack(t=.7,e=!0){this.canTrigger("crack",72)&&this.ensureCrispyReady()&&this.crispyEngine.playInitialCrack(t,e)}playCrustShatter(t=!0){this.ensureCrispyReady()&&this.crispyEngine.playMainShellBreak(t)}playLargeFragmentDetach(t,e=!0,n){this.muted||this.ensureCrispyReady()&&this.crispyEngine.playLargeFragmentDetach(t,e,n)}playFragmentCollision(t){this.muted||this.ensureCrispyReady()&&this.crispyEngine.playFragmentCollision(t)}playBagCrumbLanding(t,e=.5,n=!0){this.muted||this.ensureCrispyReady()&&this.crispyEngine.playBagCrumbLanding(t,e,n)}playShardBounce(t=.5,e=.6,n=!0,i=0){this.playFragmentCollision({fragmentId:i,collisionVelocity:e*1.6,fragmentMass:Math.pow(Math.max(.2,t),3),fragmentSize:t,surface:n?"bag-floor":"table",bagged:n})}playShardCrush(t,e=.78,n=!0){this.muted||this.ensureCrispyReady()&&this.crispyEngine.playSecondaryCrush(t,e,n)}playShardSweep(t=.5,e=!0){this.muted||this.ensureCrispyReady()&&this.crispyEngine.playBagCrumbSweep(t,e)}setCrispyAudioStage(t){this.crispyEngine.setMixStage(t)}getAudioDiagnostics(){return{crispyEvents:this.crispyEngine.getTelemetry(),materialEvents:this.materialLog,materialLabEvents:this.materialAudio.getTelemetry()}}clearAudioDiagnostics(){this.crispyEngine.clearTelemetry(),this.materialAudio.clearTelemetry(),this.materialLog=[]}playPlasticCrinkle(t=.65){if(!this.canTrigger("plastic-crinkle",78))return;const e=this.ensureContext(),n=this.bagBus??this.sfxBus;if(!e||!n||!this.whiteBuf)return;const i=e.currentTime,r=Math.max(.16,Math.min(1,t)),a=2+Math.floor(r*4),o=this.nextPitchJitter(.22);this.trackVoice(.15);for(let c=0;c<a;c++){const l=c*(.009+Math.random()*.017),h=.008+Math.random()*.013,d=this.spawnNoise(e,this.whiteBuf,h,l),u=e.createBiquadFilter();u.type="bandpass",u.frequency.value=(3100+Math.random()*4400)*o,u.Q.value=2.4+Math.random()*2.8;const f=e.createGain(),g=(.12+Math.random()*.1)*(.45+r*.55);f.gain.setValueAtTime(1e-4,i+l),f.gain.linearRampToValueAtTime(g,i+l+.0018),f.gain.exponentialRampToValueAtTime(6e-4,i+l+h),d.connect(u).connect(f).connect(n)}}playPlasticRub(t=.6){if(!this.canTrigger("plastic-rub",105))return;const e=this.ensureContext(),n=this.bagBus??this.sfxBus;if(!e||!n||!this.whiteBuf)return;const i=e.currentTime,r=Math.max(.15,Math.min(1,t)),a=.12,o=this.nextPitchJitter(.18);this.trackVoice(a);const c=this.spawnNoise(e,this.whiteBuf,a),l=e.createBiquadFilter();l.type="bandpass",l.Q.value=2.1;const h=(2500+Math.random()*1100)*o;l.frequency.setValueAtTime(h,i),l.frequency.exponentialRampToValueAtTime(h*(1.18+r*.35),i+a);const d=e.createGain();d.gain.setValueAtTime(8e-4,i),d.gain.linearRampToValueAtTime(.088*r,i+.024),d.gain.exponentialRampToValueAtTime(8e-4,i+a),c.connect(l).connect(d).connect(n)}triggerHaptic(t){if(!this.hapticsEnabled)return;const e=globalThis;if(typeof e.tt?.vibrateShort=="function")try{const n=Array.isArray(t)?t[0]??10:t;e.tt.vibrateShort({type:n>=15?"medium":"light"});return}catch{}if(typeof navigator<"u"&&typeof navigator.vibrate=="function")try{navigator.vibrate(t)}catch{}}playSurprisePop(t){if(!this.canTrigger(`surprise-${t}`,95))return;const e=this.ensureContext();if(!e||!this.sfxBus||!this.pinkBuf)return;const n=e.currentTime,i=.88+Math.random()*.24;if(t==="droplet"){this.trackVoice(.085);const a=e.createOscillator();a.type="sine",a.frequency.setValueAtTime(680*i,n),a.frequency.exponentialRampToValueAtTime(1680*i,n+.065);const o=e.createGain();o.gain.setValueAtTime(.001,n),o.gain.linearRampToValueAtTime(.11,n+.008),o.gain.exponentialRampToValueAtTime(8e-4,n+.085),a.connect(o).connect(this.sfxBus),a.start(n),a.stop(n+.085+.01)}else if(t==="bubble"){this.trackVoice(.065);const a=e.createOscillator();a.type="sine",a.frequency.setValueAtTime(420*i,n),a.frequency.exponentialRampToValueAtTime(980*i,n+.045);const o=e.createGain();o.gain.setValueAtTime(.001,n),o.gain.linearRampToValueAtTime(.095,n+.006),o.gain.exponentialRampToValueAtTime(8e-4,n+.065),a.connect(o).connect(this.sfxBus),a.start(n),a.stop(n+.065+.01)}else{this.trackVoice(.24);const a=this.spawnNoise(e,this.pinkBuf,.24),o=e.createBiquadFilter();o.type="bandpass",o.frequency.setValueAtTime(1200*i,n),o.frequency.exponentialRampToValueAtTime(2100*i,n+.24),o.Q.value=1.4;const c=e.createGain();c.gain.setValueAtTime(.001,n),c.gain.linearRampToValueAtTime(.045,n+.06),c.gain.exponentialRampToValueAtTime(8e-4,n+.24),a.connect(o).connect(c).connect(this.sfxBus)}}playPeel(){if(!this.canTrigger("peel",120))return;const t=this.ensureContext();if(!t||!this.sfxBus||!this.pinkBuf)return;const e=t.currentTime,n=.26;this.trackVoice(n);const i=this.spawnNoise(t,this.pinkBuf,n),r=t.createBiquadFilter();r.type="bandpass",r.Q.value=1.8,r.frequency.setValueAtTime(520,e),r.frequency.exponentialRampToValueAtTime(1900,e+n*.7);const a=t.createGain();a.gain.setValueAtTime(.001,e),a.gain.linearRampToValueAtTime(.16,e+.05),a.gain.exponentialRampToValueAtTime(.001,e+n),i.connect(r).connect(a).connect(this.sfxBus)}playSlice(){if(!this.canTrigger("slice",120))return;const t=this.ensureContext();if(!t||!this.sfxBus||!this.whiteBuf)return;const e=t.currentTime,n=.12;this.trackVoice(n);const i=this.spawnNoise(t,this.whiteBuf,n),r=t.createBiquadFilter();r.type="highpass",r.frequency.setValueAtTime(1800,e),r.frequency.exponentialRampToValueAtTime(4200,e+n);const a=t.createGain();a.gain.setValueAtTime(.001,e),a.gain.linearRampToValueAtTime(.14,e+.02),a.gain.exponentialRampToValueAtTime(.001,e+n),i.connect(r).connect(a).connect(this.sfxBus);const o=t.createOscillator();o.type="sine",o.frequency.setValueAtTime(880,e+.03),o.frequency.exponentialRampToValueAtTime(1320,e+.09);const c=t.createGain();c.gain.setValueAtTime(.001,e+.03),c.gain.linearRampToValueAtTime(.07,e+.04),c.gain.exponentialRampToValueAtTime(8e-4,e+.16),o.connect(c).connect(this.sfxBus),o.start(e+.03),o.stop(e+.18)}playShake(){if(!this.canTrigger("shake",160))return;const t=this.ensureContext();if(!t||!this.sfxBus)return;const e=t.currentTime,n=.42;this.trackVoice(n);const i=t.createOscillator(),r=t.createOscillator(),a=t.createGain();i.type="sine",i.frequency.setValueAtTime(150,e),i.frequency.exponentialRampToValueAtTime(210,e+.12),i.frequency.exponentialRampToValueAtTime(140,e+n),r.frequency.value=13,a.gain.setValueAtTime(34,e),a.gain.exponentialRampToValueAtTime(1,e+n),r.connect(a).connect(i.frequency);const o=t.createGain();o.gain.setValueAtTime(.001,e),o.gain.linearRampToValueAtTime(.16,e+.02),o.gain.exponentialRampToValueAtTime(.001,e+n),i.connect(o).connect(this.sfxBus),i.start(e),r.start(e),i.stop(e+n+.02),r.stop(e+n+.02)}playUiChime(t){if(this.muted)return;const e=this.ensureContext();if(!e||!this.sfxBus)return;const n=e.currentTime;(t==="collect"?[523.25,659.25,783.99]:t==="restore"?[440,587.33]:[493.88]).forEach((r,a)=>{const o=n+a*.055,c=e.createOscillator();c.type="sine",c.frequency.setValueAtTime(r,o);const l=e.createGain();l.gain.setValueAtTime(.001,o),l.gain.linearRampToValueAtTime(.09,o+.012),l.gain.exponentialRampToValueAtTime(8e-4,o+.24),c.connect(l).connect(this.sfxBus),c.start(o),c.stop(o+.26)})}}const Gt=new V0,Kt='-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';function Ie(s,t,e,n,i,r){const a=Math.min(r,n*.5,i*.5);s.beginPath(),s.moveTo(t+a,e),s.arcTo(t+n,e,t+n,e+i,a),s.arcTo(t+n,e+i,t,e+i,a),s.arcTo(t,e+i,t,e,a),s.arcTo(t,e,t+n,e,a),s.closePath()}function Ao(s,t,e){if(s.measureText(t).width<=e)return t;let n=t.length;for(;n>1&&s.measureText(`${t.slice(0,n)}…`).width>e;)n-=1;return`${t.slice(0,n)}…`}function k0(s,t,e,n,i){s.save(),s.strokeStyle=i,s.fillStyle=i,s.lineWidth=1.65,s.lineCap="round",s.lineJoin="round",s.beginPath(),s.moveTo(t-6.5,e-2.6),s.lineTo(t-3.2,e-2.6),s.lineTo(t+.8,e-5.6),s.lineTo(t+.8,e+5.6),s.lineTo(t-3.2,e+2.6),s.lineTo(t-6.5,e+2.6),s.closePath(),s.fill(),n?(s.beginPath(),s.moveTo(t+3.2,e-2.8),s.lineTo(t+7.4,e+2.8),s.moveTo(t+7.4,e-2.8),s.lineTo(t+3.2,e+2.8),s.stroke()):(s.beginPath(),s.arc(t+1.6,e,3.2,-Math.PI*.34,Math.PI*.34),s.stroke(),s.beginPath(),s.arc(t+1.6,e,5.8,-Math.PI*.34,Math.PI*.34),s.stroke()),s.restore()}class G0{constructor(t,e){C(this,"canvas");C(this,"ctx");C(this,"width");C(this,"height");C(this,"dpr");C(this,"hitZones",[]);C(this,"sliderZones",[]);C(this,"popoverRect",null);C(this,"activePopover","none");C(this,"draggingSlider",null);C(this,"draggingSliderTouchId",null);C(this,"onDirty");C(this,"splashElapsed",0);C(this,"splashDismissed",!1);C(this,"splashAlpha",1);this.platform=t,this.onDirty=e,this.width=t.layout.width,this.height=t.layout.height,this.dpr=Math.min(2,t.layout.dpr),this.canvas=document.createElement("canvas"),this.canvas.width=Math.round(this.width*this.dpr),this.canvas.height=Math.round(this.height*this.dpr),this.ctx=this.canvas.getContext("2d"),this.render()}resize(t,e){this.width=t,this.height=e,this.canvas.width=Math.round(t*this.dpr),this.canvas.height=Math.round(e*this.dpr),this.render()}isPopoverOpen(){return this.activePopover!=="none"}openPopover(t){this.splashDismissed=!0,this.splashAlpha=0,this.activePopover=t,this.render()}dismissSplash(){this.splashDismissed||(this.splashDismissed=!0,this.splashAlpha=0,this.render())}tick(t){if(!this.splashDismissed){if(this.splashElapsed+=Math.min(.05,Math.max(0,t)),this.splashElapsed>=2.75)this.splashDismissed=!0,this.splashAlpha=0,this.render();else if(this.splashElapsed>=2.15){const e=Math.max(0,1-(this.splashElapsed-2.15)/.6);Math.abs(e-this.splashAlpha)>.04&&(this.splashAlpha=e,this.render())}}}handleTouchStart(t,e,n){if(!this.splashDismissed&&this.splashAlpha>.15)return this.splashDismissed=!0,this.splashAlpha=0,this.render(),!0;for(const i of this.sliderZones)if(t>=i.x-10&&t<=i.x+i.w+10&&e>=i.y-12&&e<=i.y+i.h+12)return this.draggingSlider=i,this.draggingSliderTouchId=n,this.applySliderX(i,t),!0;for(let i=this.hitZones.length-1;i>=0;i--){const r=this.hitZones[i];if(t>=r.x&&t<=r.x+r.w&&e>=r.y&&e<=r.y+r.h)return r.onTap(),this.render(),!0}if(this.activePopover!=="none"&&this.popoverRect){const i=this.popoverRect;return t>=i.x&&t<=i.x+i.w&&e>=i.y&&e<=i.y+i.h||(this.activePopover="none",this.render()),!0}return!1}handleTouchMove(t,e,n){return this.draggingSlider&&this.draggingSliderTouchId===n?(this.applySliderX(this.draggingSlider,t),!0):!1}handleTouchEnd(t){return this.draggingSlider&&this.draggingSliderTouchId===t?(this.draggingSlider=null,this.draggingSliderTouchId=null,!0):!1}applySliderX(t,e){const n=Math.max(.08,Math.min(1,(e-t.x)/Math.max(1,t.w)));oe.getState().updatePhysicsParam(t.key,Math.round(n*50)/50),this.render()}render(){const t=this.ctx,e=this.width,n=this.height,i=this.platform.layout,r=oe.getState(),a=Ke[r.currentToyId],o=r.materialPresets[r.currentToyId]??vn[r.currentToyId],c=Fe[o];this.hitZones=[],this.sliderZones=[],this.popoverRect=null,t.save(),t.setTransform(this.dpr,0,0,this.dpr,0,0),t.clearRect(0,0,e,n);const l=r.isActivelyPlaying&&this.activePopover==="none"?.3:1;t.globalAlpha=l;const h=i.topBarY,d=Math.max(36,i.topBarHeight),u=12,f=e-i.capsuleReserveRight,g=34,m=Math.min(228,Math.max(150,f-u-g-10)),p=Math.min(f-g,u+m+8);this.drawGlassPill(t,u,h,m,d,d/2);const M=9,x=t.createRadialGradient(u+16,h+d/2-2,1,u+18,h+d/2,M);x.addColorStop(0,a.palette.highlight),x.addColorStop(.65,a.palette.primary),x.addColorStop(1,a.palette.secondary),t.fillStyle=x,t.beginPath(),t.arc(u+18,h+d/2,M,0,Math.PI*2),t.fill(),t.fillStyle="#4B2E1E",t.font=`700 13px ${Kt}`,t.textBaseline="middle",t.textAlign="left",t.fillText(a.name,u+33,h+d/2-6),t.fillStyle="#8F6A52",t.font=`600 9.5px ${Kt}`;const y=`${c.name} · ${c.uiMeta.shortTag.split("·")[0].trim()}`;t.fillText(Ao(t,y,Math.max(48,m-66)),u+33,h+d/2+8);const T=u+m-18,S=r.collection[r.currentToyId].collected;t.fillStyle=S?"#E05D6F":"#B7937B",t.font=`700 14px ${Kt}`,t.textAlign="center",t.fillText(S?"♥":"♡",T,h+d/2+1),this.hitZones.push({x:u+m-34,y:h,w:34,h:d,onTap:()=>{oe.getState().toggleCollect(),Gt.playUiChime("collect")}});const P=h+(d-g)/2;this.drawGlassPill(t,p,P,g,g,g/2,r.muted),k0(t,p+g/2,P+g/2,r.muted,r.muted?"#B06A2C":"#5D3C2A"),this.hitZones.push({x:p,y:P,w:g,h:g,onTap:()=>{oe.getState().toggleMuted()}});const D=h+d+8;if(t.save(),Ie(t,u,D,50,19,5),t.fillStyle="rgba(255, 250, 244, 0.82)",t.fill(),t.strokeStyle="rgba(72, 165, 108, 0.62)",t.lineWidth=1,t.stroke(),t.fillStyle="#2F7D4E",t.font=`800 9.5px ${Kt}`,t.textAlign="center",t.fillText("CADPA 8+",u+25,D+10),t.restore(),this.hitZones.push({x:u-2,y:D-3,w:56,h:26,onTap:()=>{this.activePopover=this.activePopover==="age"?"none":"age"}}),this.platform.sidebarAvailable&&!this.platform.launchedFromSidebar){const z=u+58;this.drawGlassPill(t,z,D-2,74,22,11),t.fillStyle="#8B5C43",t.font=`700 10px ${Kt}`,t.textAlign="center",t.fillText("侧边栏复访",z+37,D+9.5),this.hitZones.push({x:z,y:D-2,w:74,h:22,onTap:()=>this.platform.openSidebarRevisit()})}const b=n-i.bottomSafePad,_=44,A=b-_,B=Math.min(e-20,392),N=(e-B)/2,V=34,q=A-V-8,W=Math.min(e-20,392),Z=(e-W)/2,Y=5,ct=(W-Y*3)/4;Je.forEach((z,X)=>{const Q=Z+X*(ct+Y),rt=z.id===r.currentToyId;this.drawGlassPill(t,Q,q,ct,V,17,rt);const dt=6,xt=t.createRadialGradient(Q+12,q+V/2-1,1,Q+13,q+V/2,dt);xt.addColorStop(0,z.palette.highlight),xt.addColorStop(.7,z.palette.primary),xt.addColorStop(1,z.palette.secondary),t.fillStyle=xt,t.beginPath(),t.arc(Q+13,q+V/2,dt,0,Math.PI*2),t.fill(),t.fillStyle=rt?"#4A2B18":"#7D5A44",t.font=`${rt?700:600} 10.5px ${Kt}`,t.textAlign="left";const Ot=z.name.replace("原味","");t.fillText(Ot,Q+23,q+V/2+1),this.hitZones.push({x:Q,y:q,w:ct,h:V,onTap:()=>{r.currentToyId!==z.id&&(oe.getState().selectToy(z.id),Gt.playUiChime("switch"),this.activePopover="none")}})}),this.drawGlassPill(t,N,A,B,_,22);const ft=r.interactionMode==="orbit",F=r.currentToyId==="crispy-sweet-potato"&&r.crustPhase!=="intact",$=[{label:r.bagged?"拆袋":"套袋",active:r.bagged,onTap:()=>{oe.getState().toggleBagged(),Gt.playPlasticCrinkle(.72)}},{label:F?"裹壳":"重捏",active:!1,highlight:F||o==="kinetic-sand",onTap:()=>{oe.getState().triggerRestore(),Gt.playUiChime("restore")}},{label:"材质",active:this.activePopover==="material",onTap:()=>{this.activePopover=this.activePopover==="material"?"none":"material"}},{label:"口味",active:this.activePopover==="variant",onTap:()=>{this.activePopover=this.activePopover==="variant"?"none":"variant"}},{label:"手感",active:this.activePopover==="feel",onTap:()=>{this.activePopover=this.activePopover==="feel"?"none":"feel"}},{label:ft?"捏捏":"旋转",active:ft,onTap:()=>{oe.getState().setInteractionMode(ft?"squish":"orbit")}}],ut=5,U=(B-ut*2)/$.length;$.forEach((z,X)=>{const Q=N+ut+X*U,rt=A+5,dt=_-10;(z.active||z.highlight)&&(Ie(t,Q+1,rt,U-2,dt,17),t.fillStyle=z.active?"rgba(244, 224, 184, 0.72)":"rgba(232, 155, 72, 0.22)",t.fill()),t.fillStyle=z.active?"#4A2B18":z.highlight?"#B65A1A":"#6B4834",t.font=`${z.active||z.highlight?700:600} 12px ${Kt}`,t.textAlign="center",t.fillText(z.label,Q+U/2,rt+dt/2+1),this.hitZones.push({x:Q,y:A,w:U,h:_,onTap:z.onTap})}),t.globalAlpha=1,this.activePopover==="material"?this.drawMaterialPopover(t,e,q-10,o):this.activePopover==="variant"?this.drawVariantPopover(t,e,q-10):this.activePopover==="feel"?this.drawFeelPopover(t,e,q-10):this.activePopover==="age"&&this.drawAgeRatingModal(t,e,n),this.platform.toastText&&this.drawToastBanner(t,e,h+d+36,this.platform.toastText),!this.splashDismissed&&this.splashAlpha>.01&&this.drawComplianceSplash(t,e,n,this.splashAlpha),t.restore(),this.onDirty()}drawMaterialPopover(t,e,n,i){const r=Math.min(e-22,372),a=336,o=(e-r)/2,c=Math.max(88,n-a);this.popoverRect={x:o,y:c,w:r,h:a},this.drawGlassPill(t,o,c,r,a,20,!1,"rgba(255, 250, 244, 0.94)"),t.fillStyle="#4A2B18",t.font=`700 13.5px ${Kt}`,t.textAlign="left",t.fillText("材质实验室 · 8 种真实触感",o+14,c+22),t.fillStyle="#8F6A52",t.font=`700 14px ${Kt}`,t.textAlign="center",t.fillText("✕",o+r-20,c+22),this.hitZones.push({x:o+r-36,y:c+6,w:32,h:32,onTap:()=>{this.activePopover="none"}});const l=o+12,h=c+38,d=6,u=(r-24-d)/2,f=44;Pr.forEach((y,T)=>{const S=T%2,P=Math.floor(T/2),D=l+S*(u+d),b=h+P*(f+d),_=y.materialId===i;Ie(t,D,b,u,f,12),t.fillStyle=_?"rgba(244, 224, 184, 0.62)":"rgba(255, 255, 255, 0.72)",t.fill(),t.strokeStyle=_?"rgba(209, 134, 72, 0.9)":"rgba(139, 92, 67, 0.14)",t.lineWidth=_?1.5:1,t.stroke(),t.fillStyle=y.visualProfile.surfaceTint,t.beginPath(),t.arc(D+16,b+f/2,9,0,Math.PI*2),t.fill(),t.strokeStyle="rgba(139, 92, 67, 0.25)",t.lineWidth=1,t.stroke(),t.fillStyle="#4A2B18",t.font=`700 11.5px ${Kt}`,t.textAlign="left",t.fillText(y.name,D+31,b+16),t.fillStyle="#8F6A52",t.font=`500 9px ${Kt}`,t.fillText(Ao(t,y.uiMeta.shortTag,u-38),D+31,b+31),this.hitZones.push({x:D,y:b,w:u,h:f,onTap:()=>{oe.getState().selectMaterialPreset(y.materialId),Gt.playUiChime("switch"),this.activePopover="none"}})});const g=Fe[i],v=h+4*(f+d)+4,m=g.coreParams,p=[{label:"柔软度",v:m.softness},{label:"回弹速",v:m.recoverySpeed},{label:"延展性",v:m.stretchability}],M=(r-24-16)/3;p.forEach((y,T)=>{const S=o+12+T*(M+8);t.fillStyle="#7C5844",t.font=`600 10px ${Kt}`,t.textAlign="left",t.fillText(y.label,S,v+10),t.fillStyle="#C86A2F",t.textAlign="right",t.fillText(`${Math.round(y.v*100)}%`,S+M,v+10),Ie(t,S,v+17,M,5,2.5),t.fillStyle="rgba(139, 92, 67, 0.14)",t.fill(),Ie(t,S,v+17,Math.max(8,M*y.v),5,2.5),t.fillStyle="#D9823C",t.fill()});const x=v+30;Ie(t,o+12,x,r-24,28,9),t.fillStyle="rgba(244, 224, 184, 0.45)",t.fill(),t.fillStyle="#7C441C",t.font=`600 10.5px ${Kt}`,t.textAlign="left",t.fillText(`✦ ${g.uiMeta.experienceTip}`,o+20,x+14.5)}drawVariantPopover(t,e,n){const i=oe.getState(),r=_0(i.currentToyId),a=i.variantByToy[i.currentToyId]??$i[i.currentToyId],o=Ss(i.currentToyId,a),c=Math.min(e-28,336),l=52+r.length*52,h=(e-c)/2,d=Math.max(88,n-l);this.popoverRect={x:h,y:d,w:c,h:l},this.drawGlassPill(t,h,d,c,l,20,!1,"rgba(255, 250, 244, 0.94)"),t.fillStyle="#4A2B18",t.font=`700 13.5px ${Kt}`,t.textAlign="left",t.fillText(`口味切换 · ${Ke[i.currentToyId].name}`,h+14,d+24),r.forEach((u,f)=>{const g=d+42+f*50,v=u.id===o.id;Ie(t,h+12,g,c-24,44,14),t.fillStyle=v?"rgba(244, 224, 184, 0.58)":"rgba(255, 255, 255, 0.72)",t.fill(),t.strokeStyle=v?"rgba(209, 134, 72, 0.85)":"rgba(139, 92, 67, 0.14)",t.lineWidth=v?1.5:1,t.stroke();const m=t.createRadialGradient(h+30,g+20,2,h+32,g+22,12);m.addColorStop(0,u.palette.highlight),m.addColorStop(.65,u.palette.primary),m.addColorStop(1,u.palette.secondary),t.fillStyle=m,t.beginPath(),t.arc(h+32,g+22,12,0,Math.PI*2),t.fill(),t.fillStyle="#4A2B18",t.font=`700 12.5px ${Kt}`,t.textAlign="left",t.fillText(u.name,h+52,g+16),t.fillStyle="#8F6A52",t.font=`500 10.5px ${Kt}`,t.fillText(u.tagline,h+52,g+31),this.hitZones.push({x:h+12,y:g,w:c-24,h:44,onTap:()=>{oe.getState().selectVariant(u.id),Gt.playUiChime("switch"),this.activePopover="none"}})})}drawFeelPopover(t,e,n){const i=oe.getState(),r=Ke[i.currentToyId],a=i.physicsOverrides[i.currentToyId],o=[{key:"softness",label:"柔软度"},{key:"elasticity",label:"Q 弹度"},{key:"recovery",label:"回弹速度"},{key:"viscosity",label:"指印留痕"}];r.hasCrispyShell&&o.push({key:"brittleness",label:"外壳脆度"});const c=Math.min(e-28,344),l=86+o.length*40,h=(e-c)/2,d=Math.max(88,n-l);this.popoverRect={x:h,y:d,w:c,h:l},this.drawGlassPill(t,h,d,c,l,20,!1,"rgba(255, 250, 244, 0.94)"),t.fillStyle="#4A2B18",t.font=`700 13.5px ${Kt}`,t.textAlign="left",t.fillText(`手感微调 · ${r.name}`,h+14,d+24),o.forEach((f,g)=>{const v=d+44+g*40,m=a[f.key];t.fillStyle="#5D3C2A",t.font=`600 11.5px ${Kt}`,t.textAlign="left",t.fillText(f.label,h+16,v+8),t.fillStyle="#C86A2F",t.textAlign="right",t.fillText(`${Math.round(m*100)}`,h+c-16,v+8);const p=h+16,M=c-32,x=v+20;Ie(t,p,x,M,6,3),t.fillStyle="rgba(139, 92, 67, 0.16)",t.fill(),Ie(t,p,x,M*m,6,3),t.fillStyle="#E08A42",t.fill();const y=p+M*m;t.fillStyle="#FFFDF9",t.beginPath(),t.arc(y,x+3,8,0,Math.PI*2),t.fill(),t.strokeStyle="#D97B35",t.lineWidth=2.2,t.stroke(),this.sliderZones.push({x:p,y:x-6,w:M,h:18,key:f.key})});const u=d+l-38;Ie(t,h+14,u,c-28,28,10),t.fillStyle="rgba(244, 224, 184, 0.48)",t.fill(),t.fillStyle="#7C4B28",t.font=`700 11.5px ${Kt}`,t.textAlign="center",t.fillText("恢复原厂手感",h+c/2,u+14.5),this.hitZones.push({x:h+14,y:u,w:c-28,h:28,onTap:()=>{oe.getState().resetCurrentPhysics(),Gt.playUiChime("restore")}})}drawAgeRatingModal(t,e,n){t.save(),t.fillStyle="rgba(46, 30, 20, 0.36)",t.fillRect(0,0,e,n);const i=Math.min(e-36,332),r=292,a=(e-i)/2,o=Math.round((n-r)*.46);this.popoverRect={x:a,y:o,w:i,h:r},this.drawGlassPill(t,a,o,i,r,20,!1,"rgba(255, 251, 246, 0.98)"),Ie(t,a+18,o+18,62,22,6),t.fillStyle="rgba(47, 125, 78, 0.12)",t.fill(),t.strokeStyle="#2F7D4E",t.lineWidth=1.2,t.stroke(),t.fillStyle="#2F7D4E",t.font=`800 10.5px ${Kt}`,t.textAlign="center",t.textBaseline="middle",t.fillText("CADPA 8+",a+49,o+29.5),t.fillStyle="#4A2B18",t.font=`700 15px ${Kt}`,t.textAlign="left",t.fillText("适龄提示说明",a+88,o+29.5),t.fillStyle="#8F6A52",t.font=`700 14px ${Kt}`,t.textAlign="center",t.fillText("✕",a+i-22,o+29),this.hitZones.push({x:a+i-40,y:o+12,w:34,h:34,onTap:()=>{this.activePopover="none"}});const c=["1、本游戏是一款模拟解压休闲类小游戏，适用于年满","8周岁及以上的用户，建议未成年人在家长监护下使用","游戏产品。","2、本游戏画面温馨治愈，以软体捏压与材质触感体验","为核心玩法，无暴力血腥内容，无陌生人社交功能。","3、本游戏为单机免费休闲体验，无付费道具与随机抽取","玩法，请合理安排时间，享受健康生活。"];t.fillStyle="#6B4834",t.font=`500 11.5px ${Kt}`,t.textAlign="left",c.forEach((h,d)=>{t.fillText(h,a+18,o+62+d*23)});const l=o+r-48;Ie(t,a+24,l,i-48,34,17),t.fillStyle="#7E4D31",t.fill(),t.fillStyle="#FFFDF9",t.font=`700 12.5px ${Kt}`,t.textAlign="center",t.fillText("我知道了",a+i/2,l+17.5),this.hitZones.push({x:a+24,y:l,w:i-48,h:34,onTap:()=>{this.activePopover="none"}}),t.restore()}drawToastBanner(t,e,n,i){t.save(),t.font=`600 12px ${Kt}`;const r=Math.min(e-44,t.measureText(i).width+28),a=(e-r)/2;Ie(t,a,n,r,30,15),t.fillStyle="rgba(74, 43, 24, 0.88)",t.fill(),t.fillStyle="#FFFDF9",t.textAlign="center",t.textBaseline="middle",t.fillText(Ao(t,i,r-16),e/2,n+15.5),t.restore()}drawComplianceSplash(t,e,n,i){t.save(),t.globalAlpha=i;const r=t.createLinearGradient(0,0,0,n);r.addColorStop(0,"#F5ECE1"),r.addColorStop(1,"#E7D8C7"),t.fillStyle=r,t.fillRect(0,0,e,n);const a=Math.max(48,this.platform.layout.topBarY);Ie(t,18,a,56,56,12),t.fillStyle="#FFFFFF",t.fill(),t.strokeStyle="#2F7D4E",t.lineWidth=2,t.stroke(),t.fillStyle="#2F7D4E",t.font=`800 19px ${Kt}`,t.textAlign="center",t.textBaseline="middle",t.fillText("8+",46,a+23),t.font=`700 9px ${Kt}`,t.fillText("适龄提示",46,a+43);const o=e/2,c=n*.42,l=t.createRadialGradient(o-10,c-42,6,o,c-34,34);l.addColorStop(0,"#FFD98E"),l.addColorStop(.55,"#D26E3C"),l.addColorStop(1,"#7B341C"),t.fillStyle=l,t.beginPath(),t.arc(o,c-34,34,0,Math.PI*2),t.fill(),t.fillStyle="#4A2B18",t.font=`800 24px ${Kt}`,t.textAlign="center",t.fillText("红薯捏捏研究所",o,c+26),t.fillStyle="#8F6A52",t.font=`600 12.5px ${Kt}`,t.fillText("8 种真实触感材质 · 治愈系软体工坊",o,c+52),Ie(t,o-64,c+78,128,32,16),t.fillStyle="rgba(255, 251, 246, 0.86)",t.fill(),t.strokeStyle="rgba(139, 92, 67, 0.24)",t.lineWidth=1,t.stroke(),t.fillStyle="#7E4D31",t.font=`700 12px ${Kt}`,t.fillText("轻触进入工坊",o,c+94.5);const h=n-Math.max(96,this.platform.layout.bottomSafePad+78);t.fillStyle="#5D3C2A",t.font=`700 12px ${Kt}`,t.fillText("《健康游戏忠告》",o,h),t.fillStyle="#7C5844",t.font=`500 11px ${Kt}`,t.fillText("抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。",o,h+21),t.fillText("适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。",o,h+39),t.restore()}drawGlassPill(t,e,n,i,r,a,o=!1,c){t.save(),Ie(t,e,n,i,r,a),t.fillStyle=c??(o?"rgba(255, 250, 240, 0.94)":"rgba(255, 251, 246, 0.84)"),t.shadowColor="rgba(116, 76, 52, 0.12)",t.shadowBlur=12,t.shadowOffsetY=3,t.fill(),t.shadowColor="transparent",t.strokeStyle=o?"rgba(217, 149, 101, 0.82)":"rgba(139, 92, 67, 0.16)",t.lineWidth=o?1.5:1,t.stroke(),t.restore()}}class Il{constructor(t,e,n){C(this,"geometry");C(this,"vertexCount");C(this,"restPos");C(this,"restNorm");C(this,"disp");C(this,"vel");C(this,"plastic");C(this,"retainedPlastic");C(this,"tempDisp");C(this,"baseColors");C(this,"stress");C(this,"strainAttr");C(this,"adjOffsets");C(this,"adjNeighbors");C(this,"bodySquash",0);C(this,"bodySquashVel",0);C(this,"bodyTiltX",0);C(this,"bodyTiltZ",0);C(this,"bodyTiltVelX",0);C(this,"bodyTiltVelZ",0);C(this,"foamReleaseTimer",-1);C(this,"foamSecondaryTriggered",!1);C(this,"foamPeakMagnitude",0);C(this,"reshapeActive",!1);C(this,"floorY");C(this,"center");C(this,"approxRadius");C(this,"minHalfExtent");C(this,"vertexClearance");C(this,"maxAllowedIndent");C(this,"currentCompression",0);C(this,"currentStretch",0);C(this,"currentWobble",0);C(this,"maxLiveDisplacement",0);C(this,"isSleeping",!0);C(this,"normalSkipCounter",0);this.geometry=t,this.maxAllowedIndent=n?.maxAllowedIndent??null;const i=t.attributes.position;this.vertexCount=i.count,t.attributes.normal||t.computeVertexNormals();const r=t.attributes.normal;this.restPos=new Float32Array(i.array),this.restNorm=new Float32Array(r.array),this.disp=new Float32Array(this.vertexCount*3),this.vel=new Float32Array(this.vertexCount*3),this.plastic=new Float32Array(this.vertexCount*3),this.retainedPlastic=new Float32Array(this.vertexCount*3),this.tempDisp=new Float32Array(this.vertexCount*3),this.stress=new Float32Array(this.vertexCount),t.setAttribute("aRestPos",new re(new Float32Array(this.restPos),3)),t.setAttribute("aRestNormal",new re(new Float32Array(this.restNorm),3)),this.strainAttr=new re(this.stress,1),this.strainAttr.setUsage(Vh),t.setAttribute("aStrain",this.strainAttr);const a=t.attributes.color;this.baseColors=a?new Float32Array(a.array):null,t.computeBoundingBox();const o=t.boundingBox??new Un;this.center=new L,o.getCenter(this.center);const c=new L;o.getSize(c),this.approxRadius=Math.max(c.x,c.y,c.z)*.5||1,this.minHalfExtent=Math.max(.22,Math.min(c.x,c.y,c.z)*.5),this.floorY=e??o.min.y+.012,this.vertexClearance=new Float32Array(this.vertexCount);const l=c.x>c.y*1.25&&c.x>c.z*1.25;for(let u=0;u<this.vertexCount;u++){const f=u*3,g=l?0:this.restPos[f]-this.center.x,v=this.restPos[f+1]-this.center.y,m=this.restPos[f+2]-this.center.z,p=Math.sqrt(g*g+v*v+m*m);this.vertexClearance[u]=Math.max(.08,Math.min(this.minHalfExtent,p))}const{offsets:h,neighbors:d}=this.buildAdjacency(t);this.adjOffsets=h,this.adjNeighbors=d}buildAdjacency(t){const e=Array.from({length:this.vertexCount},()=>new Set),n=t.getIndex(),i=this.restPos,r=new Map;for(let d=0;d<this.vertexCount;d++){const u=Math.round(i[d*3]*2e3),f=Math.round(i[d*3+1]*2e3),g=Math.round(i[d*3+2]*2e3),v=`${u}_${f}_${g}`;let m=r.get(v);m||(m=[],r.set(v,m)),m.push(d)}const a=(d,u)=>{d!==u&&(e[d].add(u),e[u].add(d))};if(n){const d=n.array;for(let u=0;u<d.length;u+=3){const f=d[u],g=d[u+1],v=d[u+2];a(f,g),a(g,v),a(v,f)}}for(const d of r.values())if(d.length>1)for(let u=0;u<d.length;u++)for(let f=u+1;f<d.length;f++)a(d[u],d[f]);let o=0;const c=new Int32Array(this.vertexCount+1);for(let d=0;d<this.vertexCount;d++)c[d]=o,o+=e[d].size;c[this.vertexCount]=o;const l=new Int32Array(o);let h=0;for(let d=0;d<this.vertexCount;d++)for(const u of e[d])l[h++]=u;return{offsets:c,neighbors:l}}applyTapImpulse(t,e,n,i,r){this.isSleeping=!1,this.reshapeActive=!1,this.foamReleaseTimer=-1,this.foamSecondaryTriggered=!1;const a=r?.deformationProfile,o=a?.behaviorMode??"foam",c=a?.indentRadiusScale??1,l=a?.indentDepthScale??1,h=a?.bulgeRatio??.42,d=a?.plasticRetention??0,u=this.approxRadius*(.38+i.softness*.22)*c,f=.26+(1-(a?.rimCrispness??.35))*.16,g=1/(2*u*u*f),v=u*(o==="mousse"?1.85:2.1),m=(.62+i.softness*1.02)*(1.26-i.resistance*.62)*l,p=n*m,M=o==="sand"?.56:o==="cream"?.44:o==="foam"?.42:i.viscosity*(1-i.elasticity*.78)*.34,x=t.x,y=t.y,T=t.z,S=e.x,P=e.y,D=e.z,b=a?.wholeBodySquash??1,_=o==="sand"?.08:o==="mousse"||o==="foam"?.38*b:(.28+i.elasticity*.98)*b;this.bodySquashVel-=Math.max(.15,P)*n*2.5*_,this.bodyTiltVelX+=(x-this.center.x)*n*2*_,this.bodyTiltVelZ+=(T-this.center.z)*n*2*_;let A=0;for(let B=0;B<this.vertexCount;B++){const N=B*3,V=this.restPos[N]+this.disp[N],q=this.restPos[N+1]+this.disp[N+1],W=this.restPos[N+2]+this.disp[N+2],Z=V-x,Y=q-y,ct=W-T,ft=Z*Z+Y*Y+ct*ct;if(ft>v*v)continue;const F=Math.sqrt(ft),$=Math.exp(-ft*g),ut=p*$;if(o==="sand"){const U=ut*.14;this.disp[N]-=S*U,this.disp[N+1]-=P*U,this.disp[N+2]-=D*U,this.retainedPlastic[N]-=S*U*.92,this.retainedPlastic[N+1]-=P*U*.92,this.retainedPlastic[N+2]-=D*U*.92}else{const U=o==="foam"||o==="mousse"?3.2:4.8;if(this.vel[N]-=S*ut*U,this.vel[N+1]-=P*ut*U,this.vel[N+2]-=D*ut*U,M>.01&&(this.plastic[N]-=S*ut*M*.16,this.plastic[N+1]-=P*ut*M*.16,this.plastic[N+2]-=D*ut*M*.16),d>.25){const z=ut*d*.11;this.retainedPlastic[N]-=S*z,this.retainedPlastic[N+1]-=P*z,this.retainedPlastic[N+2]-=D*z}}if(F>u*.4&&F<v){const U=(F-u*.4)/(v-u*.4),z=Math.sin(U*Math.PI)*h*p;if(o==="sand"){const X=z*.095;this.disp[N]+=this.restNorm[N]*X,this.disp[N+1]+=this.restNorm[N+1]*X,this.disp[N+2]+=this.restNorm[N+2]*X,this.retainedPlastic[N]+=this.restNorm[N]*X*.88,this.retainedPlastic[N+1]+=this.restNorm[N+1]*X*.88,this.retainedPlastic[N+2]+=this.restNorm[N+2]*X*.88}else this.vel[N]+=this.restNorm[N]*z*3.4,this.vel[N+1]+=this.restNorm[N+1]*z*3.4,this.vel[N+2]+=this.restNorm[N+2]*z*3.4}A+=ut}return this.currentCompression=Math.min(1,this.currentCompression+.45),Math.min(1,A/16)}applyPressAndDrag(t,e,n,i,r,a,o){this.isSleeping=!1,this.reshapeActive=!1,this.foamReleaseTimer=-1,this.foamSecondaryTriggered=!1;const c=Math.min(a,.05),l=o?.deformationProfile,h=l?.behaviorMode??"foam",d=l?.indentDepthScale??1,u=l?.indentRadiusScale??1,f=l?.bulgeRatio??.42,g=l?.stretchScale??1,v=l?.stickyTether??.15,m=l?.plasticRetention??0,p=l?.rimCrispness??.35,M=.54+r.softness*1.02,x=1.24-r.resistance*.6,y=M*x,T=ht.smoothstep(i,0,.16),S=ht.smoothstep(i,.14,.52),P=ht.smoothstep(i,.48,1.15),D=.22+T*.24+S*.32+P*.22,b=this.minHalfExtent*(.34+r.softness*.17)*x*d,A=(this.maxAllowedIndent!==null?Math.min(b,this.maxAllowedIndent):b)*D,B=l?.wholeBodySquash??1,N=-Math.max(0,e.y)*(.065+r.softness*.09)*D*B,V=h==="sand"?4.5:9;this.bodySquash+=(N-this.bodySquash)*Math.min(1,c*V),h!=="sand"&&(this.bodyTiltX+=((t.x-this.center.x)*.07*D-this.bodyTiltX)*Math.min(1,c*7),this.bodyTiltZ+=((t.z-this.center.z)*.07*D-this.bodyTiltZ)*Math.min(1,c*7));const q=this.minHalfExtent*(.58+r.softness*.26)*u,W=q*(h==="mousse"?1.9:2.3),Z=.24+(1-p)*.18,Y=1/(2*q*q*Z),ct=t.x,ft=t.y,F=t.z,$=e.x,ut=e.y,U=e.z,z=n.length(),X=z>.16?.16/z:1,Q=n.x*X,rt=n.y*X,dt=n.z*X,xt=Math.min(z,.16),Ot=(.84+r.softness*.92+(1-r.resistance)*.4)*(1.16-r.friction*.3)*g,it=ct-this.center.x,lt=ft-this.center.y,I=F-this.center.z,Et=Math.min(1,c*(16+r.softness*12)),nt=h==="foam"?c*5.8:h==="mousse"?c*5.2:h==="mochi"?c*3.8:h==="slime"?c*6.4:c*(1.6+r.viscosity*5.5)*Math.max(0,1-r.elasticity*.88),mt=m>.05?c*(2.6+m*5.2):0;let pt=0,bt=0;for(let vt=0;vt<this.vertexCount;vt++){const w=vt*3,E=this.restPos[w],k=this.restPos[w+1],J=this.restPos[w+2],st=E-ct,tt=k-ft,Ct=J-F,St=st*st+tt*tt+Ct*Ct;if(St>W*W)continue;const wt=Math.sqrt(St),Xt=Math.exp(-St*Y),ot=h==="crystal"||h==="sand"?Math.min(1,Math.pow(Xt,.85)*1.18):Math.min(1,Xt*1.24),_t=-$*A*ot,Lt=-ut*A*ot,Ft=-U*A*ot;if(ot>.02){const yt=Et*ot;if(this.disp[w]+=(_t-this.disp[w])*yt*.78,this.disp[w+1]+=(Lt-this.disp[w+1])*yt*.78,this.disp[w+2]+=(Ft-this.disp[w+2])*yt*.78,this.vel[w]*=1-.42*ot,this.vel[w+1]*=1-.42*ot,this.vel[w+2]*=1-.42*ot,nt>.002){const kt=h==="foam"||h==="mousse"?.96:.86;this.plastic[w]+=(_t*kt-this.plastic[w])*Math.min(1,nt*ot),this.plastic[w+1]+=(Lt*kt-this.plastic[w+1])*Math.min(1,nt*ot),this.plastic[w+2]+=(Ft*kt-this.plastic[w+2])*Math.min(1,nt*ot)}if(mt>.002){const kt=h==="sand"?.94:m,zt=Math.min(1,mt*ot);this.retainedPlastic[w]+=(_t*kt-this.retainedPlastic[w])*zt,this.retainedPlastic[w+1]+=(Lt*kt-this.retainedPlastic[w+1])*zt,this.retainedPlastic[w+2]+=(Ft*kt-this.retainedPlastic[w+2])*zt}pt+=ot*c}if(wt>q*.34&&wt<W){const yt=(wt-q*.34)/(W-q*.34),kt=Math.sin(yt*Math.PI),zt=h==="cream"?1+Math.sin(Math.atan2(Ct,st)*7+wt*8)*.16:1,$t=A*f*kt*y*zt,O=wt>1e-4?1/wt:0,gt=h==="slime"||h==="cream"?.46:.28,et=this.restNorm[w]*(1-gt)+st*O*gt,at=this.restNorm[w+1]*(1-gt)+tt*O*gt,Rt=this.restNorm[w+2]*(1-gt)+Ct*O*gt,Pt=Et*(h==="cream"||h==="sand"?.46:.38);if(this.disp[w]+=(et*$t-this.disp[w]*.16)*Pt,this.disp[w+1]+=(at*$t-this.disp[w+1]*.16)*Pt,this.disp[w+2]+=(Rt*$t-this.disp[w+2]*.16)*Pt,mt>.002&&(h==="cream"||h==="sand")){const Ht=h==="sand"?.62:.48,he=Math.min(1,mt*.35*kt);this.retainedPlastic[w]+=(et*$t*Ht-this.retainedPlastic[w])*he,this.retainedPlastic[w+1]+=(at*$t*Ht-this.retainedPlastic[w+1])*he,this.retainedPlastic[w+2]+=(Rt*$t*Ht-this.retainedPlastic[w+2])*he}}if(xt>4e-4){const yt=Math.exp(-St/(2*q*q*.72)),kt=Q*Ot*yt,zt=rt*Ot*yt,$t=dt*Ot*yt,O=h==="cream"?.65:h==="sand"?.32:.92;if(this.disp[w]+=kt*O,this.disp[w+1]+=zt*O,this.disp[w+2]+=$t*O,v>.22){const gt=v*.58*yt;this.plastic[w]+=kt*gt,this.plastic[w+1]+=zt*gt+xt*v*.1*yt,this.plastic[w+2]+=$t*gt}if(h==="cream"?(this.retainedPlastic[w]+=kt*.28,this.retainedPlastic[w+1]+=zt*.22,this.retainedPlastic[w+2]+=$t*.28):h==="sand"&&(this.retainedPlastic[w]+=kt*.24,this.retainedPlastic[w+1]+=zt*.18-xt*.12*yt,this.retainedPlastic[w+2]+=$t*.24),h!=="sand"){this.vel[w]+=kt*4.8,this.vel[w+1]+=zt*4.8,this.vel[w+2]+=$t*4.8;const gt=.065*yt*(.4+r.softness*.6),et=lt*dt-I*rt,at=I*Q-it*dt,Rt=it*rt-lt*Q;this.disp[w]+=et*gt,this.disp[w+1]+=at*gt,this.disp[w+2]+=Rt*gt}bt+=xt*yt}}return this.currentCompression=Math.min(1,D*(.55+r.softness*.45)),this.currentStretch=Math.min(1,this.currentStretch*.8+bt*.075),{indentEnergy:Math.min(1,pt*.16),stretchEnergy:Math.min(1,bt*.055)}}applyGlobalWobble(t,e){this.isSleeping=!1;const n=t.clone().normalize();this.bodySquashVel+=n.y*e*1.1,this.bodyTiltVelX+=n.x*e*.9,this.bodyTiltVelZ+=n.z*e*.9;for(let i=0;i<this.vertexCount;i++){const r=i*3,a=this.restPos[r]-this.center.x,o=this.restPos[r+1]-this.center.y,c=this.restPos[r+2]-this.center.z,l=Math.max(0,(this.restPos[r+1]-this.floorY)/(this.approxRadius*1.6)),h=a*n.x+o*n.y+c*n.z;this.vel[r]+=(n.x*l*1.25-a*.35*h)*e,this.vel[r+1]+=(n.y*l*1.25-o*.35*h)*e,this.vel[r+2]+=(n.z*l*1.25-c*.35*h)*e}}applyReleaseBounce(t,e){this.isSleeping=!1;const n=e?.deformationProfile.behaviorMode??"foam",i=e?.recoveryProfile.overshoot??0,r=e?.recoveryProfile.secondaryRebound??0;let a=0;for(let l=0;l<this.vertexCount;l++){const h=l*3,d=this.disp[h],u=this.disp[h+1],f=this.disp[h+2];a+=Math.sqrt(d*d+u*u+f*f)}const o=Math.min(1,a/(this.vertexCount*.072));if(n==="sand"||n==="cream"||n==="mousse")return o;if(n==="foam"&&r>.05)return this.foamReleaseTimer=0,this.foamSecondaryTriggered=!1,this.foamPeakMagnitude=o,o;const c=(.45+t.elasticity*3)*(.65+i*2.2);if(t.elasticity>.55||i>.1){const l=1+i*2.4;this.bodySquashVel-=this.bodySquash*(6+t.elasticity*14)*l,this.bodyTiltVelX-=this.bodyTiltX*(5+t.elasticity*10)*l,this.bodyTiltVelZ-=this.bodyTiltZ*(5+t.elasticity*10)*l;for(let h=0;h<this.vertexCount;h++){const d=h*3;this.vel[d]-=this.disp[d]*c,this.vel[d+1]-=this.disp[d+1]*c,this.vel[d+2]-=this.disp[d+2]*c}}return o}beginSmoothReshape(){this.isSleeping=!1,this.reshapeActive=!0,this.foamReleaseTimer=-1}step(t,e,n,i){if(this.isSleeping)return this.currentCompression*=.85,this.currentStretch*=.85,this.currentWobble*=.85,0;const r=Math.min(t,.045),a=2,o=r/a,c=i?.deformationProfile,l=i?.recoveryProfile,h=c?.behaviorMode??"foam",d=l?.dampingBoost??1,u=l?.jiggleCycles??1,f=l?.reflowRate??1,g=l?.secondaryRebound??0,v=c?Math.max(1,Math.min(1.55,c.stretchScale*.72)):1;if(!n&&this.foamReleaseTimer>=0){if(this.foamReleaseTimer+=r,!this.foamSecondaryTriggered&&this.foamReleaseTimer>1.02&&this.foamPeakMagnitude>.12&&g>.05){this.foamSecondaryTriggered=!0;const ut=this.foamPeakMagnitude*g*.42;this.bodySquashVel+=ut*1.15;for(let U=0;U<this.vertexCount;U++){const z=U*3;this.vel[z]+=this.restNorm[z]*ut*.18,this.vel[z+1]+=this.restNorm[z+1]*ut*.22,this.vel[z+2]+=this.restNorm[z+2]*ut*.18}}this.foamReleaseTimer>2.6&&(this.foamReleaseTimer=-1)}let m=14+e.elasticity*136+e.recovery*46,p=(1.6+(1-e.elasticity)*12.2+e.viscosity*6)*d,M=(.32+Math.pow(e.recovery,1.35)*4.6+e.elasticity*2.4)*f;h==="foam"?(m=26+e.recovery*24,p=14.5*d,M=1.42):h==="jelly"?(m=225+e.elasticity*85,p=10.6*d,M=14):h==="slime"?(m=24+e.recovery*26,p=10.2*d,M=1.55):h==="mochi"?(m=62+e.elasticity*45,p=9.4*d,M=2.65):h==="cream"?(m=28,p=16.5*d,M=1.55):h==="sand"?(m=46,p=26,M=2.4):h==="crystal"?(m=112+e.elasticity*52,p=6.2*d,M=5.2):h==="mousse"&&(m=30+e.recovery*22,p=13.8*d,M=1.92);const x=h==="sand"?.06:.16+e.softness*.16,y=this.minHalfExtent*(.46+e.softness*.16)*v,T=this.maxAllowedIndent!==null?Math.min(y,this.maxAllowedIndent*1.15):y,S=T*T,P=h==="jelly"?148:h==="crystal"?98:24+e.elasticity*85,D=h==="jelly"?2.8:h==="sand"?20:(2.6+(1-e.elasticity)*9.5+e.viscosity*4.2)/Math.max(.45,u);let b=0,_=0,A=0;const B=this.reshapeActive?Math.exp(-5.4*o):h==="sand"||h==="cream"?1:Math.exp(-2.8*o);for(let ut=0;ut<a;ut++){n||(this.bodySquashVel+=(-P*this.bodySquash-D*this.bodySquashVel)*o,this.bodySquash+=this.bodySquashVel*o,this.bodyTiltVelX+=(-P*.78*this.bodyTiltX-D*.9*this.bodyTiltVelX)*o,this.bodyTiltX+=this.bodyTiltVelX*o,this.bodyTiltVelZ+=(-P*.78*this.bodyTiltZ-D*.9*this.bodyTiltVelZ)*o,this.bodyTiltZ+=this.bodyTiltVelZ*o),this.tempDisp.set(this.disp);const U=Math.exp(-M*o*(n?.14:this.reshapeActive?3.5:1));for(let z=0;z<this.vertexCount;z++){const X=z*3;this.plastic[X]*=U,this.plastic[X+1]*=U,this.plastic[X+2]*=U,B<.9999&&(this.retainedPlastic[X]*=B,this.retainedPlastic[X+1]*=B,this.retainedPlastic[X+2]*=B);const Q=this.adjOffsets[z],rt=this.adjOffsets[z+1],dt=rt-Q;let xt=this.tempDisp[X],Ot=this.tempDisp[X+1],it=this.tempDisp[X+2];if(dt>0){let _t=0,Lt=0,Ft=0;for(let kt=Q;kt<rt;kt++){const zt=this.adjNeighbors[kt]*3;_t+=this.tempDisp[zt],Lt+=this.tempDisp[zt+1],Ft+=this.tempDisp[zt+2]}const yt=1/dt;xt=_t*yt,Ot=Lt*yt,it=Ft*yt}const lt=this.disp[X],I=this.disp[X+1],Et=this.disp[X+2],nt=this.plastic[X]+this.retainedPlastic[X],mt=this.plastic[X+1]+this.retainedPlastic[X+1],pt=this.plastic[X+2]+this.retainedPlastic[X+2],bt=-m*(lt-nt)+(xt-lt)*m*x-p*this.vel[X],vt=-m*(I-mt)+(Ot-I)*m*x-p*this.vel[X+1],w=-m*(Et-pt)+(it-Et)*m*x-p*this.vel[X+2];let E=this.vel[X]+bt*o,k=this.vel[X+1]+vt*o,J=this.vel[X+2]+w*o,st=lt+E*o,tt=I+k*o,Ct=Et+J*o;const St=this.restPos[X+1]+tt;if(St<this.floorY){const _t=this.floorY-St;tt=this.floorY-this.restPos[X+1],k<0&&(k*=-.12);const Lt=this.restPos[X]-this.center.x,Ft=this.restPos[X+2]-this.center.z,yt=Math.sqrt(Lt*Lt+Ft*Ft)+1e-4;st+=Lt/yt*_t*.52,Ct+=Ft/yt*_t*.52}const wt=-(st*this.restNorm[X]+tt*this.restNorm[X+1]+Ct*this.restNorm[X+2]),Xt=this.maxAllowedIndent!==null?Math.min(this.vertexClearance[z]*.52,this.maxAllowedIndent):this.vertexClearance[z]*.52;if(wt>Xt){const _t=wt-Xt;st+=this.restNorm[X]*_t,tt+=this.restNorm[X+1]*_t,Ct+=this.restNorm[X+2]*_t,E*=.4,k*=.4,J*=.4}const ot=st*st+tt*tt+Ct*Ct;if(ot>S){const _t=T/Math.sqrt(ot);st*=_t,tt*=_t,Ct*=_t,E*=.6,k*=.6,J*=.6}if(this.vel[X]=E,this.vel[X+1]=k,this.vel[X+2]=J,this.disp[X]=st,this.disp[X+1]=tt,this.disp[X+2]=Ct,ut===a-1){const _t=st-this.retainedPlastic[X],Lt=tt-this.retainedPlastic[X+1],Ft=Ct-this.retainedPlastic[X+2];b+=_t*_t+Lt*Lt+Ft*Ft+(E*E+k*k+J*J)*.04,_+=this.retainedPlastic[X]*this.retainedPlastic[X]+this.retainedPlastic[X+1]*this.retainedPlastic[X+1]+this.retainedPlastic[X+2]*this.retainedPlastic[X+2],ot>A&&(A=ot)}}}this.maxLiveDisplacement=Math.sqrt(A);const N=this.geometry.attributes.position,V=N.array,q=this.geometry.attributes.color,W=q?q.array:null,Z=1+this.bodySquash,Y=1/Math.sqrt(Math.max(.65,Z)),ct=1/Math.max(.5,this.approxRadius*1.6);for(let ut=0;ut<this.vertexCount;ut++){const U=ut*3,z=this.restPos[U],X=this.restPos[U+1],Q=this.restPos[U+2],rt=Math.max(0,(X-this.floorY)*ct),dt=this.disp[U],xt=this.disp[U+1],Ot=this.disp[U+2],it=(z-this.center.x)*Y+this.center.x+this.bodyTiltX*rt,lt=this.floorY+(X-this.floorY)*Z,I=(Q-this.center.z)*Y+this.center.z+this.bodyTiltZ*rt;V[U]=it+dt,V[U+1]=Math.max(this.floorY,lt+xt),V[U+2]=I+Ot;const Et=dt*this.restNorm[U]+xt*this.restNorm[U+1]+Ot*this.restNorm[U+2],nt=Math.max(-1,Math.min(1,Et/(this.approxRadius*.18)));if(this.stress[ut]=nt,W&&this.baseColors){const mt=nt<0?1+nt*.2:1+nt*.11;W[U]=Math.min(1,this.baseColors[U]*mt),W[U+1]=Math.min(1,this.baseColors[U+1]*(nt<0?mt*.96:mt)),W[U+2]=Math.min(1,this.baseColors[U+2]*(nt<0?mt*.94:mt))}}N.needsUpdate=!0,this.strainAttr.needsUpdate=!0,q&&(q.needsUpdate=!0),this.normalSkipCounter++,(b>1e-5||this.normalSkipCounter%2===0)&&this.geometry.computeVertexNormals();const ft=this.bodySquash*this.bodySquash+this.bodySquashVel*this.bodySquashVel*.02+this.bodyTiltX*this.bodyTiltX+this.bodyTiltZ*this.bodyTiltZ+(this.bodyTiltVelX*this.bodyTiltVelX+this.bodyTiltVelZ*this.bodyTiltVelZ)*.02,F=b/this.vertexCount+ft*.25,$=_/this.vertexCount;return this.currentWobble=Math.min(1,Math.sqrt(ft)*3.8),n||(this.currentCompression*=Math.exp(-5.8*r),this.currentStretch*=Math.exp(-7*r)),this.reshapeActive&&$<1e-6&&F<1e-6&&(this.reshapeActive=!1,this.retainedPlastic.fill(0)),!n&&!this.reshapeActive&&F<1e-7&&this.foamReleaseTimer<0?($<1e-6?this.snapToRest():this.geometry.computeVertexNormals(),this.isSleeping=!0,this.currentCompression=0,this.currentStretch=0,this.currentWobble=0,0):Math.min(1,Math.sqrt(F)*5.8)}clearRetainedShape(){this.retainedPlastic.fill(0),this.isSleeping=!1}reset(t=!0){this.disp.fill(0),this.vel.fill(0),this.plastic.fill(0),this.retainedPlastic.fill(0),this.stress.fill(0),this.strainAttr.needsUpdate=!0,this.bodySquash=0,this.bodySquashVel=0,this.bodyTiltX=0,this.bodyTiltZ=0,this.bodyTiltVelX=0,this.bodyTiltVelZ=0,this.foamReleaseTimer=-1,this.foamSecondaryTriggered=!1,this.reshapeActive=!1,this.maxLiveDisplacement=0,this.snapToRest(),t?this.applyGlobalWobble(new L(0,1,0),1.45):this.isSleeping=!0}findNearestVertex(t){let e=0,n=1/0;const i=t.x,r=t.y,a=t.z;for(let o=0;o<this.vertexCount;o++){const c=o*3,l=this.restPos[c]-i,h=this.restPos[c+1]-r,d=this.restPos[c+2]-a,u=l*l+h*h+d*d;u<n&&(n=u,e=o)}return e}getLiveVertexPosition(t,e){const n=this.geometry.attributes.position.array,i=t*3;return e.set(n[i],n[i+1],n[i+2])}getLiveVertexNormal(t,e){const n=this.geometry.attributes.normal.array,i=t*3;return e.set(n[i],n[i+1],n[i+2]).normalize()}getVertexDisplacement(t,e){const n=t*3;return e.set(this.disp[n],this.disp[n+1],this.disp[n+2])}snapToRest(){const t=this.geometry.attributes.position;t.array.set(this.restPos),t.needsUpdate=!0,this.stress.fill(0),this.strainAttr.needsUpdate=!0,this.baseColors&&this.geometry.attributes.color&&(this.geometry.attributes.color.array.set(this.baseColors),this.geometry.attributes.color.needsUpdate=!0),this.geometry.computeVertexNormals()}}function Xn(s,t,e){const n=Math.sin(s*127.1+t*311.7+e*74.7)*43758.5453123;return n-Math.floor(n)}function Es(s,t,e){const n=Math.floor(s),i=Math.floor(t),r=Math.floor(e),a=s-n,o=t-i,c=e-r,l=a*a*(3-2*a),h=o*o*(3-2*o),d=c*c*(3-2*c),u=Xn(n,i,r),f=Xn(n+1,i,r),g=Xn(n,i+1,r),v=Xn(n+1,i+1,r),m=Xn(n,i,r+1),p=Xn(n+1,i,r+1),M=Xn(n,i+1,r+1),x=Xn(n+1,i+1,r+1),y=u+(f-u)*l,T=g+(v-g)*l,S=m+(p-m)*l,P=M+(x-M)*l,D=y+(T-y)*h,b=S+(P-S)*h;return D+(b-D)*d}function Me(s,t,e){return Es(s,t,e)*.54+Es(s*2.07+11.4,t*2.07-7.2,e*2.07+5.8)*.27+Es(s*4.19-4.3,t*4.19+17.6,e*4.19-9.1)*.13+Es(s*8.37+6.1,t*8.37+3.9,e*8.37+13.7)*.06}function mr(s,t,e){const n=s*Math.PI*2,i=(1-t)*Math.PI,r=Math.sin(i),a=Math.cos(i),o=-Math.cos(n)*r,c=a,l=Math.sin(n)*r;return e.set(c,o,-l)}function Ll(s,t,e){const n=Math.atan2(t,e),i=1.02+Math.sin(s*3+.3)*.08,r=(Me(s*8.2+3.2,t*8.2-1.4,e*8.2+2.1)-.5)*.22+(Es(s*18-4.1,t*18,e*18+6.3)-.5)*.08,a=ht.clamp((s+.02)/.66,-1.5,1.5),o=Math.max(0,1-a*a),c=.07+.34*Math.pow(o,.65),h=Math.abs(n-i+r)/Math.max(.03,c);if(o<=.01||h>1.45)return{fleshMask:0,lipMask:0,cavityDepth:0};const d=(1-ht.smoothstep(h,.78,1))*ht.smoothstep(o,.02,.14),u=Math.exp(-Math.pow((h-1.06)/.16,2))*ht.smoothstep(o,.04,.18),f=Math.pow(Math.max(0,1-h),.72)*Math.pow(o,.5);return{fleshMask:d,lipMask:u,cavityDepth:f}}function Fl(s,t,e,n,i=1,r=!1){const a=s,o=Math.abs(a),c=Math.sqrt(Math.max(1e-6,t*t+e*e)),l=t/c,h=e/c,d=Math.atan2(l,h),u=a<0?Math.pow(Math.max(.045,1-Math.pow(o,3.15)*.8),.36):Math.pow(Math.max(.038,1-Math.pow(o,2.75)*.84),.4),f=1+.075*Math.sin(a*3.2-.3)-.055*Math.exp(-Math.pow((a-.22)/.28,2))+.055*Math.exp(-Math.pow((a+.36)/.34,2)),v=1-ht.smoothstep(o,.91,1)*.14,m=1+.062*Math.cos(d*2+.4+a*.65)+.048*Math.sin(d*3-.9+a*1.1)+.028*Math.cos(d*5+1.4-a*.8),p=(Me(s*2.3+1.7,t*2.3-.9,e*2.3+2.4)-.5)*.21,M=(Me(s*3.8-2.1,t*7.8+1.8,e*7.8-2.5)-.5)*.048*(1-o*.55);let x=0;if(r){const B=Ll(s,t,e),N=(Me(s*14+5.1,t*14,e*14-3.2)-.5)*.032;x=-.095*B.cavityDepth+.034*B.lipMask+N*B.fleshMask}const y=.042*(a*a-.34)+.024*Math.sin(a*2.6-.3),T=.082*Math.sin(a*2.4+.45)-.032*(a*a-.3),S=.375*u*f*v*m,P=(1+p+M+x)*i,D=Math.sign(a)*Math.pow(o,.86)*.84*(1+p*.08)*i;let b=l*c*S*.88*P+y*i;const _=h*c*S*1.06*P+T*i,A=-.23*i;return b<A&&(b=A+(b-A)*.26),n.set(D,b,_)}function Co(s=1,t=!1){const e=new Rn(1,96,68),n=e.attributes.position,i=e.attributes.uv,r=n.count,a=new Float32Array(r*3),o=new L,c=new L;for(let u=0;u<r;u++){const f=i.getX(u),g=i.getY(u);mr(f,g,o),Fl(o.x,o.y,o.z,c,s,t),n.setXYZ(u,c.x,c.y,c.z),a[u*3]=1,a[u*3+1]=1,a[u*3+2]=1}n.needsUpdate=!0,e.setAttribute("color",new re(a,3)),e.setAttribute("uv1",new re(new Float32Array(i.array),2)),e.computeBoundingBox();const l=e.boundingBox,h=(l.min.x+l.max.x)*.5,d=(l.min.z+l.max.z)*.5;return e.translate(-h,-l.min.y+.02,-d),e.computeBoundingBox(),e.computeBoundingSphere(),e.computeVertexNormals(),e}function H0(){const t=document.createElement("canvas");t.width=768,t.height=768;const e=t.getContext("2d"),n=e.createImageData(768,768),i=n.data,r=document.createElement("canvas");r.width=768,r.height=768;const a=r.getContext("2d"),o=a.createImageData(768,768),c=o.data,l=document.createElement("canvas");l.width=768,l.height=768;const h=l.getContext("2d"),d=h.createImageData(768,768),u=d.data,f=new Float32Array(768*768),g=new L,v=[[-.42,.44,.72,.24],[.24,.36,.84,.28],[.52,.56,.42,.19],[-.18,.68,-.58,.22],[.08,.22,.92,.18]],m=[];for(let A=0;A<18;A++){const B=A*2.399963+.5,N=-.78+A/17*1.56,V=Math.sqrt(Math.max(.05,1-N*N));m.push([N,Math.cos(B)*V,Math.sin(B)*V,.042+A%3*.011])}for(let A=0;A<768;A++){const B=1-A/767;for(let N=0;N<768;N++){const V=N/767;mr(V,B,g);const q=g.x,W=g.y,Z=g.z,Y=Ll(q,W,Z),ct=Me(q*2.6+1.4,W*2.6-2.1,Z*2.6+3.2),ft=Me(q*3.8-5.1,W*3.8+4.3,Z*3.8-1.9),F=Me(q*5.2+.7,W*13.5-3.4,Z*13.5+2.8),$=Me(q*14.5-2.6,W*6.4+4.1,Z*6.4-1.5),ut=Me(q*28+3.1,W*28-2.3,Z*28+5.7);let U=158+(ct-.5)*34+(F-.5)*28,z=66+(ct-.5)*26+(F-.5)*20,X=52+(ft-.5)*24+($-.5)*14;const Q=ht.smoothstep(ct,.52,.84)*.48;U=U*(1-Q)+194*Q,z=z*(1-Q)+104*Q,X=X*(1-Q)+54*Q;const rt=ht.smoothstep(F,.62,.88)*.24;U=U*(1-rt)+196*rt,z=z*(1-rt)+128*rt,X=X*(1-rt)+108*rt;let dt=0;const xt=(Me(q*7.2,W*7.2,Z*7.2)-.5)*.14;for(let bt=0;bt<v.length;bt++){const[vt,w,E,k]=v[bt],J=Math.hypot(q-vt,W-w,Z-E)+xt;if(J<k){const st=1-ht.smoothstep(J,k*.35,k);st>dt&&(dt=st)}}dt=Math.max(dt,Y.lipMask*.82),U=U*(1-dt*.68)+46*dt*.68,z=z*(1-dt*.72)+21*dt*.72,X=X*(1-dt*.7)+17*dt*.7;let Ot=0;for(let bt=0;bt<m.length;bt++){const[vt,w,E,k]=m[bt],J=Math.hypot(q-vt,W-w,Z-E);J<k&&(Ot=Math.max(Ot,1-J/k))}U*=1-Ot*.25,z*=1-Ot*.28,X*=1-Ot*.24;let it=.5+(F-.5)*.34+($-.5)*.22+(ut-.5)*.12-Ot*.2+Y.lipMask*.18,lt=ht.clamp(.86+(1-ct)*.1-dt*.14+rt*.08,.62,.96),I=ht.clamp(.84+(F-.5)*.26-Ot*.22-Y.lipMask*.18,.48,1);if(Y.fleshMask>.01){const bt=Y.fleshMask,vt=Me(q*5.2+1.2,W*24-4.1,Z*24+3.7),w=Me(q*18-1.5,W*36+2.2,Z*36),E=Me(q*12-2.3,W*12+5.2,Z*12),k=ht.smoothstep(E,.48,.84),J=1-ht.smoothstep(Y.cavityDepth,.18,.72),st=246+(vt-.5)*28+k*9-J*28,tt=152+(vt-.5)*48+(w-.5)*22+k*24-J*44,Ct=16+(E-.5)*14+k*10-J*8;U=U*(1-bt)+st*bt,z=z*(1-bt)+tt*bt,X=X*(1-bt)+Ct*bt;const St=.42+(vt-.5)*.4+(w-.5)*.22;it=it*(1-bt)+St*bt;const wt=ht.clamp(.4-k*.2+J*.08,.18,.52);lt=lt*(1-bt)+wt*bt,I=I*(1-bt)+(.72+(vt-.5)*.26-J*.18)*bt}else{const bt=Me(q*9+2.4,W*4.5-1.2,Z*9+3.1),vt=ht.smoothstep(Z,.15,.75)*ht.smoothstep(W,-.35,.65),w=ht.smoothstep(bt,.66,.84)*vt*.75;w>.02&&(U=U*(1-w*.42)+128*w*.42,z=z*(1-w*.48)+46*w*.48,X=X*(1-w*.55)+12*w*.55,lt=lt*(1-w*.78)+.16*w*.78)}const Et=A*768+N,nt=Et*4;f[Et]=it,i[nt]=Math.round(ht.clamp(U,0,255)),i[nt+1]=Math.round(ht.clamp(z,0,255)),i[nt+2]=Math.round(ht.clamp(X,0,255)),i[nt+3]=255;const mt=Math.round(lt*255);c[nt]=mt,c[nt+1]=mt,c[nt+2]=mt,c[nt+3]=255;const pt=Math.round(I*255);u[nt]=pt,u[nt+1]=pt,u[nt+2]=pt,u[nt+3]=255}}e.putImageData(n,0,0),a.putImageData(o,0,0),h.putImageData(d,0,0);const p=document.createElement("canvas");p.width=768,p.height=768;const M=p.getContext("2d"),x=M.createImageData(768,768),y=x.data,T=2.8,S=(A,B)=>{const N=(A%768+768)%768,V=Math.max(0,Math.min(767,B));return f[V*768+N]};for(let A=0;A<768;A++)for(let B=0;B<768;B++){const N=(S(B+1,A-1)+2*S(B+1,A)+S(B+1,A+1)-(S(B-1,A-1)+2*S(B-1,A)+S(B-1,A+1)))*T,V=(S(B-1,A+1)+2*S(B,A+1)+S(B+1,A+1)-(S(B-1,A-1)+2*S(B,A-1)+S(B+1,A-1)))*T,q=1/Math.sqrt(N*N+V*V+1),W=(A*768+B)*4;y[W]=Math.round((-N*q*.5+.5)*255),y[W+1]=Math.round((-V*q*.5+.5)*255),y[W+2]=Math.round((q*.5+.5)*255),y[W+3]=255}M.putImageData(x,0,0);const P=new ye(t);P.colorSpace=le,P.wrapS=ce,P.wrapT=xe,P.anisotropy=8;const D=new ye(p);D.wrapS=ce,D.wrapT=xe,D.anisotropy=8;const b=new ye(r);b.wrapS=ce,b.wrapT=xe,b.anisotropy=8;const _=new ye(l);return _.wrapS=ce,_.wrapT=xe,_.anisotropy=4,{map:P,normalMap:D,roughnessMap:b,aoMap:_}}function W0(){const t=document.createElement("canvas");t.width=512,t.height=512;const e=t.getContext("2d"),n=e.createImageData(512,512),i=n.data,r=document.createElement("canvas");r.width=512,r.height=512;const a=r.getContext("2d"),o=a.createImageData(512,512),c=o.data,l=document.createElement("canvas");l.width=512,l.height=512;const h=l.getContext("2d"),d=h.createImageData(512,512),u=d.data,f=new Float32Array(512*512),g=new L;for(let b=0;b<512;b++){const _=1-b/511;for(let A=0;A<512;A++){const B=A/511;mr(B,_,g);const N=g.x,V=g.y,q=g.z,W=Me(N*3.4+4.1,V*3.4-2.3,q*3.4+1.5),Z=Me(N*5.2-1.2,V*20+3.1,q*20-2.4),Y=Me(N*24+7.2,V*24-5.1,q*24+2.8),ct=ht.smoothstep(V,-.1,.72),ft=(1-ct*.65)*.45+ht.smoothstep(Math.abs(N),.58,.98)*.35;let F=245+(W-.5)*24+(Z-.5)*18,$=160+(W-.5)*38+(Z-.5)*24+ct*26,ut=22+(W-.5)*14+(Y-.5)*12;F=F*(1-ft*.25)+186*ft*.25,$=$*(1-ft*.42)+84*ft*.42,ut=ut*(1-ft*.4)+14*ft*.4;const U=.5+(Z-.5)*.36+(Y-.5)*.22,z=ht.clamp(.38+(1-W)*.22-ct*.08,.2,.66),X=ht.clamp(.82+(Z-.5)*.24,.58,1),Q=b*512+A,rt=Q*4;f[Q]=U,i[rt]=Math.round(ht.clamp(F,0,255)),i[rt+1]=Math.round(ht.clamp($,0,255)),i[rt+2]=Math.round(ht.clamp(ut,0,255)),i[rt+3]=255;const dt=Math.round(z*255);c[rt]=dt,c[rt+1]=dt,c[rt+2]=dt,c[rt+3]=255;const xt=Math.round(X*255);u[rt]=xt,u[rt+1]=xt,u[rt+2]=xt,u[rt+3]=255}}e.putImageData(n,0,0),a.putImageData(o,0,0),h.putImageData(d,0,0);const v=document.createElement("canvas");v.width=512,v.height=512;const m=v.getContext("2d"),p=m.createImageData(512,512),M=p.data,x=2.6,y=(b,_)=>{const A=(b%512+512)%512,B=Math.max(0,Math.min(511,_));return f[B*512+A]};for(let b=0;b<512;b++)for(let _=0;_<512;_++){const A=(y(_+1,b-1)+2*y(_+1,b)+y(_+1,b+1)-(y(_-1,b-1)+2*y(_-1,b)+y(_-1,b+1)))*x,B=(y(_-1,b+1)+2*y(_,b+1)+y(_+1,b+1)-(y(_-1,b-1)+2*y(_,b-1)+y(_+1,b-1)))*x,N=1/Math.sqrt(A*A+B*B+1),V=(b*512+_)*4;M[V]=Math.round((-A*N*.5+.5)*255),M[V+1]=Math.round((-B*N*.5+.5)*255),M[V+2]=Math.round((N*.5+.5)*255),M[V+3]=255}m.putImageData(p,0,0);const T=new ye(t);T.colorSpace=le,T.wrapS=ce,T.wrapT=xe,T.anisotropy=8;const S=new ye(v);S.wrapS=ce,S.wrapT=xe,S.anisotropy=8;const P=new ye(r);P.wrapS=ce,P.wrapT=xe,P.anisotropy=8;const D=new ye(l);return D.wrapS=ce,D.wrapT=xe,D.anisotropy=4,{map:T,normalMap:S,roughnessMap:P,aoMap:D}}function X0(s,t,e,n){const i=s.createImageData(e,n),r=t.createImageData(e,n),a=i.data,o=r.data,c=new L;for(let l=0;l<n;l++){const h=1-l/(n-1);for(let d=0;d<e;d++){const u=d/(e-1);mr(u,h,c);const f=c.x,g=c.y,v=c.z,m=Me(f*4.2+2.1,g*4.2-1.4,v*4.2+5.2),p=Me(f*10.5-3.3,g*10.5+4.1,v*10.5-2.7),M=Me(f*22,g*22,v*22),x=ht.smoothstep(g,-.2,.85),y=ht.smoothstep(Math.abs(f),.55,1),T=ht.clamp(.3+m*.46+x*.24-y*.36,0,1),S=152+T*84+(p-.5)*18,P=50+T*78+(p-.5)*16,D=10+T*16+(M-.5)*6,b=Math.round(ht.clamp(128+(p-.5)*50+(M-.5)*22,56,204)),_=(l*e+d)*4;a[_]=Math.round(ht.clamp(S,0,255)),a[_+1]=Math.round(ht.clamp(P,0,255)),a[_+2]=Math.round(ht.clamp(D,0,255)),a[_+3]=255,o[_]=b,o[_+1]=b,o[_+2]=b,o[_+3]=255}}s.putImageData(i,0,0),t.putImageData(r,0,0)}function gr(s,t){const e=Math.sin(s*127.1+t*311.7)*43758.5453123;return e-Math.floor(e)}function vr(s,t){const e=Math.floor(s),n=Math.floor(t),i=s-e,r=t-n,a=i*i*(3-2*i),o=r*r*(3-2*r),c=gr(e,n),l=gr(e+1,n),h=gr(e,n+1),d=gr(e+1,n+1);return c+(l-c)*a+(h-c)*o+(c-l-h+d)*a*o}function Nl(s,t){return vr(s,t)*.52+vr(s*2.07+11.3,t*2.07-4.7)*.27+vr(s*4.19-7.1,t*4.19+19.2)*.14+vr(s*8.43+3.5,t*8.43+8.9)*.07}function qn(s,t,e){const n=Math.sin(s*127.1+t*311.7+e*74.7)*43758.5453123;return n-Math.floor(n)}function yr(s,t,e){const n=Math.floor(s),i=Math.floor(t),r=Math.floor(e),a=s-n,o=t-i,c=e-r,l=a*a*(3-2*a),h=o*o*(3-2*o),d=c*c*(3-2*c),u=qn(n,i,r),f=qn(n+1,i,r),g=qn(n,i+1,r),v=qn(n+1,i+1,r),m=qn(n,i,r+1),p=qn(n+1,i,r+1),M=qn(n,i+1,r+1),x=qn(n+1,i+1,r+1),y=u+(f-u)*l,T=g+(v-g)*l,S=m+(p-m)*l,P=M+(x-M)*l,D=y+(T-y)*h,b=S+(P-S)*h;return D+(b-D)*d}function Mr(s,t,e){return yr(s,t,e)*.56+yr(s*2.08+13.1,t*2.08+7.4,e*2.08-5.2)*.27+yr(s*4.25-3.7,t*4.25+19.2,e*4.25+11.3)*.12+yr(s*8.4+2.3,t*8.4-9.1,e*8.4+4.7)*.05}function q0(s,t){let e;return s==="roasted-sweet-potato"?e=Co(1,!0):s==="crispy-sweet-potato"?e=Co(.985,!1):s==="purple-yam-cream"?e=Z0():e=$0(),t&&S0(e,t),e}function Y0(){return Co(1.055)}function Z0(){const s=new Rn(1,76,56),t=s.attributes.position,e=new Float32Array(t.count*3),n=new Dt("#4A2859"),i=new Dt("#6E4380"),r=new Dt("#8E64A0"),a=new Dt("#F5EEE3"),o=new Dt;for(let c=0;c<t.count;c++){const l=t.getX(c),h=t.getY(c),d=t.getZ(c),u=(h+1)*.5,f=Math.atan2(d,l),g=Math.sin(Math.pow(u,.8)*Math.PI),v=u<.44?.96*Math.pow(g,.68):(1-Math.pow((u-.44)/.56,1.42))*.88+.035,m=u*4.8,p=Math.cos(f*8-m),M=ht.smoothstep(u,.2,.58)*(1-ht.smoothstep(u,.89,1)),x=(Mr(l*9,h*9,d*9)-.5)*.022,y=Math.max(.028,v*(1.02+p*.095*M+x)),T=Math.pow(Math.max(0,u-.74)/.26,2.1)*.14,S=Math.sqrt(l*l+d*d)||1e-4,P=l/S*y*.54+T*.48;let D=(u-.46)*.68;const b=d/S*y*.54+T*.15;u<.14&&(D=-.31+u*.21),t.setXYZ(c,P,D,b);const _=Mr(l*11.2,h*11.2,d*11.2),A=ht.smoothstep(p,.05,.8)*ht.smoothstep(u,.3,.62),B=ht.smoothstep(u,.68,.96);o.copy(n).lerp(i,ht.smoothstep(u,.04,.48)*.8+_*.2),o.lerp(r,ht.smoothstep(u,.4,.75)*.45),o.lerp(a,Math.min(.95,A*.78+B*.74)),e[c*3]=o.r,e[c*3+1]=o.g,e[c*3+2]=o.b}return s.setAttribute("color",new re(e,3)),Ul(s),s.computeVertexNormals(),s}function $0(){const s=new Rn(1,76,56),t=s.attributes.position,e=new Float32Array(t.count*3),n=new Dt("#FBF2EB"),i=new Dt("#F8C9C3"),r=new Dt("#F09B9E"),a=new Dt("#E37C87"),o=new Dt;for(let c=0;c<t.count;c++){const l=t.getX(c),h=t.getY(c),d=t.getZ(c),u=(h+1)*.5,f=Math.pow(Math.max(0,u-.62)/.38,2),g=f*.085,v=(Mr(l*2.4+2.8,h*2.4-1.1,d*2.4+4.2)-.5)*.048,m=-.025*Math.exp(-Math.pow(l-.34,2)/.09-Math.pow(h-.12,2)/.12-Math.pow(d-.72,2)/.18),p=1-f*.16+Math.sin(u*Math.PI)*.07+v+m,M=ht.smoothstep(d,-.05,.85),x=Math.exp(-(l*l)/.058),y=Math.sin(Math.pow(u,.82)*Math.PI),T=.095*x*M*y,S=.04*Math.exp(-Math.pow(Math.abs(l)-.44,2)/.14)*y,P=l*(.49*p+S*.85);let D=h*.33+g*.85;const b=d*(.46*p)-T*.85;D<-.26&&(D=-.26+(D+.26)*.22),t.setXYZ(c,P,D,b);const _=Mr(l*4.2,h*4.2,d*4.2),A=ht.smoothstep(u,.18,.82),B=ht.smoothstep(u,.64,1),N=x*M*.24;o.copy(n).lerp(i,A*.78+_*.1),o.lerp(r,Math.min(1,ht.smoothstep(u,.42,.92)*.72+N)),o.lerp(a,B*.45),e[c*3]=o.r,e[c*3+1]=o.g,e[c*3+2]=o.b}return s.setAttribute("color",new re(e,3)),Ul(s),s.computeVertexNormals(),s}function Ul(s){s.computeBoundingBox();const t=s.boundingBox;if(!t)return;const e=(t.min.x+t.max.x)*.5,n=(t.min.z+t.max.z)*.5,i=t.min.y;s.translate(-e,-i+.025,-n),s.computeBoundingBox(),s.computeBoundingSphere()}function Bl(s,t,e=4.2,n=!0){const i=document.createElement("canvas");i.width=t,i.height=t;const r=i.getContext("2d"),a=r.createImageData(t,t),o=a.data,c=(h,d)=>{const u=Math.max(0,Math.min(t-1,h)),f=n?(d%t+t)%t:Math.max(0,Math.min(t-1,d));return s[f*t+u]};for(let h=0;h<t;h++)for(let d=0;d<t;d++){const u=(c(d+1,h-1)+2*c(d+1,h)+c(d+1,h+1)-(c(d-1,h-1)+2*c(d-1,h)+c(d-1,h+1)))*e,f=(c(d-1,h+1)+2*c(d,h+1)+c(d+1,h+1)-(c(d-1,h-1)+2*c(d,h-1)+c(d+1,h-1)))*e,g=1/Math.sqrt(u*u+f*f+1),v=(h*t+d)*4;o[v]=Math.round((-u*g*.5+.5)*255),o[v+1]=Math.round((-f*g*.5+.5)*255),o[v+2]=Math.round((g*.5+.5)*255),o[v+3]=255}r.putImageData(a,0,0);const l=new ye(i);return l.wrapS=xe,l.wrapT=n?ce:xe,l.anisotropy=8,l}function j0(s,t){let e;return s==="roasted-sweet-potato"?e=H0():s==="crispy-sweet-potato"?e=W0():s==="purple-yam-cream"?e=J0():e=K0(),t&&T0(e.map,t),e}function J0(){const t=new Float32Array(65536),e=document.createElement("canvas");e.width=256,e.height=256;const n=e.getContext("2d");n.fillStyle="#9C9C9C",n.fillRect(0,0,256,256);for(let a=0;a<256;a++)for(let o=0;o<256;o++){const c=o/256,l=a/256;t[a*256+o]=.5+Math.sin((l*24+c*6)*Math.PI)*.18+(Nl(c*24,l*24)-.5)*.25}const i=Bl(t,256,2.2,!0);i.wrapS=ce,i.repeat.set(2,2);const r=new ye(e);return r.wrapS=ce,r.wrapT=ce,{map:null,normalMap:i,roughnessMap:r}}function K0(){const t=new Float32Array(65536),e=document.createElement("canvas");e.width=256,e.height=256;const n=e.getContext("2d");n.fillStyle="#1C1C1C",n.fillRect(0,0,256,256);for(let a=0;a<256;a++)for(let o=0;o<256;o++){const c=o/256,l=a/256,h=Nl(c*16,l*16);t[a*256+o]=.5+Math.max(0,h-.68)*1.1}const i=Bl(t,256,1.5,!0);i.wrapS=ce,i.repeat.set(2,2);const r=new ye(e);return r.wrapS=ce,r.wrapT=ce,{map:null,normalMap:i,roughnessMap:r}}let Yn=null;function Ol(){if(Yn)return Yn;if(typeof navigator>"u")return Yn="high",Yn;const s=navigator.hardwareConcurrency??8,t=navigator.deviceMemory??8,e=/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);return s<=4||t<=2?Yn="low":e||s<=6||t<=4?Yn="medium":Yn="high",Yn}function Q0(s=Ol()){return s==="low"?128:256}function zl(s=Ol()){return s==="low"?.45:s==="medium"?.72:1}const ze=ht.lerp;function tg(s,t,e){return{softness:ze(s.softness,t.softness,e),elasticity:ze(s.elasticity,t.elasticity,e),viscosity:ze(s.viscosity,t.viscosity,e),resistance:ze(s.resistance,t.resistance,e),recovery:ze(s.recovery,t.recovery,e),friction:ze(s.friction,t.friction,e),brittleness:ze(s.brittleness,t.brittleness,e)}}function eg(s,t,e){return{filmFollowRate:ze(s.filmFollowRate,t.filmFollowRate,e),filmRecoveryBoost:ze(s.filmRecoveryBoost,t.filmRecoveryBoost,e),filmPhaseLag:ze(s.filmPhaseLag,t.filmPhaseLag,e),filmWrinkleScale:ze(s.filmWrinkleScale,t.filmWrinkleScale,e),filmDragCoupling:ze(s.filmDragCoupling,t.filmDragCoupling,e),bulgeLiftScale:ze(s.bulgeLiftScale,t.bulgeLiftScale,e),containPadding:ze(s.containPadding,t.containPadding,e)}}function di(s,t,e,n){let i=s%e;i<0&&(i+=e);let r=t%e;r<0&&(r+=e);let a=i*374761393+r*668265263+(n*1e3|0)*1442695041|0;return a=Math.imul(a^a>>>13,1274126177),((a^a>>>16)>>>0)*(1/4294967296)}function ws(s,t,e,n){const i=s*e,r=t*e,a=Math.floor(i),o=Math.floor(r),c=i-a,l=r-o,h=c*c*(3-2*c),d=l*l*(3-2*l),u=di(a,o,e,n),f=di(a+1,o,e,n),g=di(a,o+1,e,n),v=di(a+1,o+1,e,n);return u+(f-u)*h+(g-u)*d+(u-f-g+v)*h*d}function fi(s,t,e,n,i=4){let r=0,a=.54,o=e,c=0;for(let l=0;l<i;l++)r+=ws(s,t,o,n+l*17.3)*a,c+=a,a*=.5,o*=2;return r/c}function pn(s,t,e,n){const i=s*e,r=t*e,a=Math.floor(i),o=Math.floor(r);let c=10,l=10,h=.5;for(let d=-1;d<=1;d++)for(let u=-1;u<=1;u++){const f=a+u,g=o+d,v=di(f,g,e,n+1.1),m=di(f,g,e,n+7.9),p=f+v-i,M=g+m-r,x=Math.sqrt(p*p+M*M);x<c?(l=c,c=x,h=di(f,g,e,n+23.4)):x<l&&(l=x)}return{f1:c,f2:l,edge:Math.max(0,l-c),cellHash:h}}function pi(s){return Math.max(0,Math.min(255,Math.round(s)))}function ng(s,t,e){const n=new Uint8Array(t*t*4),i=(a,o)=>{const c=(a%t+t)%t,l=(o%t+t)%t;return s[l*t+c]};for(let a=0;a<t;a++)for(let o=0;o<t;o++){const c=(i(o+1,a-1)+2*i(o+1,a)+i(o+1,a+1)-(i(o-1,a-1)+2*i(o-1,a)+i(o-1,a+1)))*e,l=(i(o-1,a+1)+2*i(o,a+1)+i(o+1,a+1)-(i(o-1,a-1)+2*i(o,a-1)+i(o+1,a-1)))*e,h=1/Math.sqrt(c*c+l*l+1),d=(a*t+o)*4;n[d]=pi((-c*h*.5+.5)*255),n[d+1]=pi((-l*h*.5+.5)*255),n[d+2]=pi((h*.5+.5)*255),n[d+3]=255}const r=new ro(n,t,t,We);return r.wrapS=ce,r.wrapT=ce,r.magFilter=Ce,r.minFilter=Mn,r.generateMipmaps=!0,r.anisotropy=4,r.needsUpdate=!0,r}function ig(s,t){const e=new Float32Array(t*t),n=new Uint8Array(t*t*4);let i=2.6;for(let o=0;o<t;o++){const c=o/t;for(let l=0;l<t;l++){const h=l/t,d=o*t+l,u=d*4;let f=.5,g=.5,v=.5,m=.5,p=.5;if(s==="slow-foam"){i=3.4;const M=(ws(h,c,4,2.1)-.5)*.045,x=(ws(h,c,4,9.7)-.5)*.045,y=h+M,T=c+x,S=pn(y,T,14,3.2),P=pn(y,T,26,11.5),D=fi(y,T,16,41,2),b=S.cellHash>.42?1:.2,_=Math.max(0,1-S.f1*3.1)*b,A=Math.max(0,1-P.f1*2.8)*(P.cellHash>.35?.85:.25),B=Math.min(1,_*.65+A*.48);p=.64-B*.56+(D-.5)*.16;const N=.56-B*.36+(D-.5)*.06;f=N,g=N*.98,v=N*.96,m=.84+B*.14}else if(s==="bouncy-jelly"){i=1.15;const M=fi(h,c,4,5.4,2),x=pn(h,c,10,19.2),y=x.cellHash>.72?Math.max(0,1-x.f1*5.2):0;p=.5+(M-.5)*.26+y*.18;const T=.47+M*.09+y*.28;f=T,g=T*.99,v=Math.min(1,T*1.02),m=.1+(1-y)*.06}else if(s==="stretchy-slime"){i=2.1;const M=(fi(h,c,4,7.2,2)-.5)*.24,x=(fi(h,c,4,15.8,2)-.5)*.24,y=Math.sin((h*6+M*9)*Math.PI*2)*.5+.5,T=fi(h+M,c+x,8,22.4,2),S=y*.55+T*.45;p=.32+S*.42;const P=.44+S*.18;f=P,g=P*.99,v=P*.97,m=.05+(1-S)*.07}else if(s==="mochi-dough"){i=2;const M=fi(h,c,24,13.7,2),x=pn(h,c,36,41.2),y=ws(h,c,4,52.3),T=x.cellHash>.62?Math.max(0,1-x.f1*3.2):0;p=.48+(M-.5)*.26+T*.18+(y-.5)*.1;const S=.47+M*.08+T*.16;f=S,g=S*.995,v=S*.985,m=.72+T*.24+(y-.5)*.26}else if(s==="whipped-cream"){i=2.9;const M=(ws(h,c,4,8.1)-.5)*.08,x=Math.sin((h*10+c*4+M*8)*Math.PI*2)*.5+.5,y=Math.sin((h*20-c*6+M*5)*Math.PI*2)*.5+.5,T=pn(h,c,28,64.2),S=T.cellHash>.76?Math.max(0,1-T.f1*4.2):0;p=.34+x*.38+y*.14-S*.22;const P=.45+x*.12-S*.16;f=P,g=P*.995,v=P*.99,m=.54+S*.22+(1-x)*.14}else if(s==="kinetic-sand"){i=4.6;const M=pn(h,c,22,5.1),x=pn(h,c,42,17.8),y=Math.max(0,1-M.f1*1.65),T=Math.max(0,1-x.f1*1.7),S=Math.min(1,M.edge*4.2);p=.18+y*.52+T*.28;const P=.34+S*.22+(M.cellHash-.5)*.28,D=x.cellHash>.92&&T>.6?.26:0;f=Math.min(1,Math.max(.12,P+.04+D)),g=Math.min(1,Math.max(.12,P+D*.92)),v=Math.min(1,Math.max(.12,P-.05+D*.78)),m=.92-D*.55}else if(s==="crystal-putty"){i=2.7;const M=pn(h,c,10,44.3),x=pn(h,c,18,83.2),y=Math.max(0,1-M.edge*12),T=x.cellHash>.58?Math.max(0,1-Math.abs(x.f1-.22)*14):0;p=.5+(M.f1-.4)*.24+y*.28+T*.24;const S=.46+y*.34+T*.36;f=Math.min(1,S*.94),g=Math.min(1,S*1),v=Math.min(1,S*1.08),m=.05+y*.14}else{i=2.2;const M=fi(h,c,6,71.2,2),x=pn(h,c,32,12.8),y=Math.max(0,1-x.f1*3)*(x.cellHash>.46?.6:.18);p=.54+(M-.5)*.34-y*.28;const T=.53+(M-.5)*.12-y*.14;f=T,g=T*.995,v=T*.99,m=.86+y*.1}e[d]=Math.max(0,Math.min(1,p)),n[u]=pi(f*255),n[u+1]=pi(g*255),n[u+2]=pi(v*255),n[u+3]=pi(m*255)}}const r=new ro(n,t,t,We);r.wrapS=ce,r.wrapT=ce,r.magFilter=Ce,r.minFilter=Mn,r.generateMipmaps=!0,r.anisotropy=4,r.needsUpdate=!0;const a=ng(e,t,i);return{materialId:s,detailMap:r,normalMap:a,size:t}}const Vl=new Map;function Ro(s){const t=Vl.get(s);if(t)return t;const e=Q0(),n=ig(s,e);return Vl.set(s,n),n}function kl(s){let t=0;const e=()=>{t>=s.length||(Ro(s[t++]),t<s.length&&(typeof window<"u"&&"requestIdleCallback"in window?window.requestIdleCallback(e):setTimeout(e,40)))};setTimeout(e,350)}class sg{constructor(t,e,n,i,r){C(this,"material");C(this,"uniforms");C(this,"targetSheenColor",new Dt("#FFFFFF"));C(this,"targetEmissiveColor",new Dt("#000000"));C(this,"targetAttenuationColor",new Dt("#FFFFFF"));C(this,"targetSurfaceTint",new Dt("#FFFFFF"));C(this,"targetRoughness",.85);C(this,"targetClearcoat",.1);C(this,"targetClearcoatRoughness",.5);C(this,"targetTransmission",0);C(this,"targetThickness",0);C(this,"targetIor",1.4);C(this,"targetSheen",.15);C(this,"targetSheenRoughness",.8);C(this,"targetEmissiveIntensity",0);C(this,"targetAttenuationDistance",2);C(this,"targetEnvMapIntensity",.9);C(this,"targetBaseNormal",.8);C(this,"targetAoIntensity",.42);C(this,"targetTriplanarScale",6);C(this,"targetMicroNormalStrength",.7);C(this,"targetMicroAlbedoWeight",.25);C(this,"targetMicroRoughnessWeight",.22);C(this,"targetPressDarkening",.16);C(this,"targetRimTranslucency",0);C(this,"targetSurfaceTintStrength",.08);C(this,"targetSaturationScale",1);C(this,"targetLightnessShift",0);C(this,"targetFlowIntensity",0);C(this,"initialized",!1);C(this,"transitionPulse",0);this.toyId=t,this.baseTextures=e;const a=Ro(n.materialId);this.uniforms={uMicroDetailMap:{value:a.detailMap},uMicroNormalMap:{value:a.normalMap},uTriplanarScale:{value:n.surfaceProfile.triplanarScale},uMicroNormalStrength:{value:n.surfaceProfile.microNormalStrength},uMicroAlbedoWeight:{value:n.surfaceProfile.microAlbedoWeight},uMicroRoughnessWeight:{value:n.surfaceProfile.microRoughnessWeight},uPressDarkening:{value:n.visualProfile.pressDarkening},uRimTranslucency:{value:n.visualProfile.rimTranslucency},uSurfaceTint:{value:new Dt(n.visualProfile.surfaceTint)},uSurfaceTintStrength:{value:n.visualProfile.surfaceTintStrength},uSaturationScale:{value:n.visualProfile.saturationScale},uLightnessShift:{value:n.visualProfile.lightnessShift},uFlowIntensity:{value:n.internalProfile.flowIntensity},uTime:{value:0},uCompressionGlobal:{value:0},uTransitionGlow:{value:0}};const o=new sn({vertexColors:!0,map:e.map,normalMap:e.normalMap,normalScale:new Tt(.8,.8),roughnessMap:e.roughnessMap,aoMap:e.aoMap??null,aoMapIntensity:.42,metalness:0,roughness:n.visualProfile.roughnessBase,clearcoat:n.visualProfile.clearcoat,clearcoatRoughness:n.visualProfile.clearcoatRoughness,transmission:n.visualProfile.transmission,thickness:n.visualProfile.thickness,ior:n.visualProfile.ior,sheen:n.visualProfile.sheen,sheenRoughness:n.visualProfile.sheenRoughness,sheenColor:new Dt(n.visualProfile.sheenColor),emissive:new Dt(n.visualProfile.emissiveTint),emissiveIntensity:n.visualProfile.emissiveIntensity,attenuationColor:new Dt(n.visualProfile.attenuationColor),attenuationDistance:n.visualProfile.attenuationDistance,envMapIntensity:n.visualProfile.envMapIntensity});this.installMicroShader(o),this.material=o,this.applyPreset(n,i,r,!0)}installMicroShader(t){const e=this.uniforms;t.onBeforeCompile=n=>{Object.assign(n.uniforms,e),n.vertexShader=`
        attribute vec3 aRestPos;
        attribute vec3 aRestNormal;
        attribute float aStrain;
        varying vec3 vMicroRestPos;
        varying vec3 vMicroRestNormal;
        varying float vMicroStrain;
        `+n.vertexShader,n.vertexShader=n.vertexShader.replace("#include <begin_vertex>",`
        #include <begin_vertex>
        vMicroRestPos = length(aRestPos) > 0.0001 ? aRestPos : position;
        vMicroRestNormal = length(aRestNormal) > 0.0001 ? normalize(aRestNormal) : normalize(normal);
        vMicroStrain = aStrain;
        `),n.fragmentShader=`
        uniform sampler2D uMicroDetailMap;
        uniform sampler2D uMicroNormalMap;
        uniform float uTriplanarScale;
        uniform float uMicroNormalStrength;
        uniform float uMicroAlbedoWeight;
        uniform float uMicroRoughnessWeight;
        uniform float uPressDarkening;
        uniform float uRimTranslucency;
        uniform vec3 uSurfaceTint;
        uniform float uSurfaceTintStrength;
        uniform float uSaturationScale;
        uniform float uLightnessShift;
        uniform float uFlowIntensity;
        uniform float uTime;
        uniform float uCompressionGlobal;
        uniform float uTransitionGlow;

        varying vec3 vMicroRestPos;
        varying vec3 vMicroRestNormal;
        varying float vMicroStrain;

        // Seamless non-repeating triplanar sampling on curved 3D surfaces
        vec4 sampleTriplanar(sampler2D tex, vec3 p, vec3 n, float scale, vec2 flowOffset) {
          vec3 w = pow(abs(n), vec3(4.0));
          w /= max(0.0001, w.x + w.y + w.z);
          // Irrational per-axis rotations/offsets prevent any visible tiling repeat
          vec2 uvX = p.zy * scale + vec2(0.17, 0.31) + flowOffset;
          vec2 uvY = vec2(p.x * 0.866 - p.z * 0.5, p.x * 0.5 + p.z * 0.866) * scale + vec2(0.53, 0.11) + flowOffset * 0.7;
          vec2 uvZ = p.xy * scale + vec2(0.29, 0.67) - flowOffset * 0.6;
          return texture2D(tex, uvX) * w.x + texture2D(tex, uvY) * w.y + texture2D(tex, uvZ) * w.z;
        }
        `+n.fragmentShader,n.fragmentShader=n.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 microFlow = vec2(
          sin(uTime * 0.55 + vMicroRestPos.y * 2.8) * 0.018,
          cos(uTime * 0.45 + vMicroRestPos.x * 2.4) * 0.018
        ) * uFlowIntensity * (0.45 + uCompressionGlobal * 1.4);

        // Local pore compression: scale tightens slightly inside pressed depressions!
        float strainScale = uTriplanarScale * (1.0 - clamp(vMicroStrain, -0.8, 0.8) * 0.16);
        vec4 microDetail = sampleTriplanar(uMicroDetailMap, vMicroRestPos, vMicroRestNormal, strainScale, microFlow);

        // Apply material micro-albedo contrast (pore AO, sand grains, flour specks, crystal veins, air cells)
        vec3 microContrast = 1.0 + (microDetail.rgb - vec3(0.5)) * (2.0 * uMicroAlbedoWeight);
        diffuseColor.rgb *= microContrast;

        // Subtle optical saturation & lightness calibration for material authenticity
        float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        diffuseColor.rgb = mix(vec3(lum), diffuseColor.rgb, uSaturationScale);
        diffuseColor.rgb = mix(diffuseColor.rgb, uSurfaceTint, uSurfaceTintStrength);
        diffuseColor.rgb = clamp(diffuseColor.rgb + vec3(uLightnessShift), 0.0, 1.0);

        // Compression darkening inside pressed zones (slow-foam pores / kinetic-sand compaction)
        float pressDepth = clamp(-vMicroStrain, 0.0, 1.0);
        diffuseColor.rgb *= (1.0 - pressDepth * uPressDarkening);
        `),n.fragmentShader=n.fragmentShader.replace("#include <roughnessmap_fragment>",`
        #include <roughnessmap_fragment>
        float microRough = microDetail.a;
        roughnessFactor = clamp(
          mix(roughnessFactor, microRough, uMicroRoughnessWeight),
          0.03,
          0.99
        );
        `),n.fragmentShader=n.fragmentShader.replace("#include <normal_fragment_maps>",`
        #include <normal_fragment_maps>
        {
          vec3 mN = sampleTriplanar(uMicroNormalMap, vMicroRestPos, vMicroRestNormal, strainScale, microFlow).xyz * 2.0 - 1.0;
          vec3 nShift = normalize(vec3(mN.xy * uMicroNormalStrength * 0.55, 1.0));
          // Blend micro-normal perturbation smoothly into current shaded normal
          vec3 upRef = abs(normal.y) < 0.98 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
          vec3 tVec = normalize(cross(upRef, normal));
          vec3 bVec = cross(normal, tVec);
          normal = normalize(tVec * nShift.x + bVec * nShift.y + normal * nShift.z);
        }
        `),n.fragmentShader=n.fragmentShader.replace("#include <dithering_fragment>",`
        {
          vec3 Nv = normalize(normal);
          vec3 Vv = normalize(vViewPosition);
          float fresnel = pow(1.0 - clamp(abs(dot(Nv, Vv)), 0.0, 1.0), 2.35);
          float bulgeBoost = clamp(vMicroStrain, 0.0, 1.0) * 0.45;
          float pressThin = clamp(-vMicroStrain, 0.0, 1.0) * 0.25;
          float scatter = (fresnel * 0.72 + bulgeBoost + pressThin) * uRimTranslucency;
          vec3 rimColor = mix(uSurfaceTint, vec3(1.0), 0.35);
          gl_FragColor.rgb += rimColor * scatter * 0.34;
          gl_FragColor.rgb += vec3(1.0, 0.98, 0.94) * fresnel * uTransitionGlow * 0.22;
        }
        #include <dithering_fragment>
        `)},t.customProgramCacheKey=()=>`squishy-material-lab-v25-${this.toyId}`}applyPreset(t,e,n,i=!1){const r=t.visualProfile,a=t.surfaceProfile,o=Ro(t.materialId);this.uniforms.uMicroDetailMap.value=o.detailMap,this.uniforms.uMicroNormalMap.value=o.normalMap;const c=this.toyId==="roasted-sweet-potato"?.86:this.toyId==="crispy-sweet-potato"?.88:this.toyId==="purple-yam-cream"?.85:.22;n&&this.toyId==="roasted-sweet-potato"?(this.targetRoughness=.94,this.targetClearcoat=.04,this.targetClearcoatRoughness=.75,this.targetTransmission=0,this.targetThickness=0,this.targetIor=1.38,this.targetSheen=.22,this.targetSheenRoughness=.9,this.targetEmissiveIntensity=0,this.targetEnvMapIntensity=.72,this.targetBaseNormal=c*.9,this.targetAoIntensity=.45,this.targetSurfaceTintStrength=.04,this.targetSaturationScale=.98,this.targetLightnessShift=0):n&&this.toyId==="peach-jelly"?(this.targetRoughness=.1,this.targetClearcoat=.68,this.targetClearcoatRoughness=.12,this.targetTransmission=.65,this.targetThickness=1.32,this.targetIor=1.36,this.targetSheen=0,this.targetSheenRoughness=.35,this.targetEmissiveIntensity=.06,this.targetEnvMapIntensity=1.5,this.targetBaseNormal=c,this.targetAoIntensity=.15,this.targetSurfaceTintStrength=.08,this.targetSaturationScale=1.04,this.targetLightnessShift=.02):n&&this.toyId==="purple-yam-cream"?(this.targetRoughness=.56,this.targetClearcoat=.12,this.targetClearcoatRoughness=.5,this.targetTransmission=0,this.targetThickness=0,this.targetIor=1.4,this.targetSheen=.58,this.targetSheenRoughness=.64,this.targetEmissiveIntensity=0,this.targetEnvMapIntensity=.95,this.targetBaseNormal=c*.85,this.targetAoIntensity=.35,this.targetSurfaceTintStrength=.08,this.targetSaturationScale=.98,this.targetLightnessShift=.01):(this.targetRoughness=r.roughnessBase,this.targetClearcoat=r.clearcoat,this.targetClearcoatRoughness=r.clearcoatRoughness,this.targetTransmission=r.transmission,this.targetThickness=r.thickness,this.targetIor=r.ior,this.targetSheen=r.sheen,this.targetSheenRoughness=r.sheenRoughness,this.targetEmissiveIntensity=r.emissiveIntensity,this.targetEnvMapIntensity=r.envMapIntensity,this.targetBaseNormal=c*a.baseNormalRetention,this.targetAoIntensity=r.transmission>.2?.14:.4,this.targetSurfaceTintStrength=r.surfaceTintStrength,this.targetSaturationScale=r.saturationScale,this.targetLightnessShift=r.lightnessShift),this.targetAttenuationDistance=r.attenuationDistance,this.targetSheenColor.set(n&&e.material?.sheenColor?e.material.sheenColor:r.sheenColor),this.targetEmissiveColor.set(n&&e.material?.emissive?e.material.emissive:r.emissiveTint),this.targetAttenuationColor.set(n&&e.material?.attenuationColor?e.material.attenuationColor:r.attenuationColor),this.targetSurfaceTint.set(r.surfaceTint),this.targetTriplanarScale=a.triplanarScale,this.targetMicroNormalStrength=a.microNormalStrength,this.targetMicroAlbedoWeight=a.microAlbedoWeight,this.targetMicroRoughnessWeight=a.microRoughnessWeight,this.targetPressDarkening=r.pressDarkening,this.targetRimTranslucency=r.rimTranslucency,this.targetFlowIntensity=t.internalProfile.flowIntensity;const h=r.transmission<.15&&r.roughnessBase>.42?this.baseTextures.roughnessMap:null;this.material.roughnessMap!==h&&(this.material.roughnessMap=h,this.material.needsUpdate=!0),i||!this.initialized?(this.snapToTargets(),this.initialized=!0):this.transitionPulse=.85}snapToTargets(){const t=this.material;t.roughness=this.targetRoughness,t.clearcoat=this.targetClearcoat,t.clearcoatRoughness=this.targetClearcoatRoughness,t.transmission=this.targetTransmission,t.thickness=this.targetThickness,t.ior=this.targetIor,t.sheen=this.targetSheen,t.sheenRoughness=this.targetSheenRoughness,t.sheenColor.copy(this.targetSheenColor),t.emissive.copy(this.targetEmissiveColor),t.emissiveIntensity=this.targetEmissiveIntensity,t.attenuationColor.copy(this.targetAttenuationColor),t.attenuationDistance=this.targetAttenuationDistance,t.envMapIntensity=this.targetEnvMapIntensity,t.aoMapIntensity=this.targetAoIntensity,t.normalScale.set(this.targetBaseNormal,this.targetBaseNormal),this.uniforms.uTriplanarScale.value=this.targetTriplanarScale,this.uniforms.uMicroNormalStrength.value=this.targetMicroNormalStrength,this.uniforms.uMicroAlbedoWeight.value=this.targetMicroAlbedoWeight,this.uniforms.uMicroRoughnessWeight.value=this.targetMicroRoughnessWeight,this.uniforms.uPressDarkening.value=this.targetPressDarkening,this.uniforms.uRimTranslucency.value=this.targetRimTranslucency,this.uniforms.uSurfaceTint.value.copy(this.targetSurfaceTint),this.uniforms.uSurfaceTintStrength.value=this.targetSurfaceTintStrength,this.uniforms.uSaturationScale.value=this.targetSaturationScale,this.uniforms.uLightnessShift.value=this.targetLightnessShift,this.uniforms.uFlowIntensity.value=this.targetFlowIntensity,this.uniforms.uTransitionGlow.value=0}update(t,e){const n=Math.min(1,t*8.5),i=this.material;i.roughness=ht.lerp(i.roughness,this.targetRoughness,n),i.clearcoat=ht.lerp(i.clearcoat,this.targetClearcoat,n),i.clearcoatRoughness=ht.lerp(i.clearcoatRoughness,this.targetClearcoatRoughness,n),i.transmission=ht.lerp(i.transmission,this.targetTransmission,n),this.targetTransmission===0&&i.transmission<.012&&(i.transmission=0),i.thickness=ht.lerp(i.thickness,this.targetThickness,n),i.ior=ht.lerp(i.ior,this.targetIor,n),i.sheen=ht.lerp(i.sheen,this.targetSheen,n),i.sheenRoughness=ht.lerp(i.sheenRoughness,this.targetSheenRoughness,n),i.sheenColor.lerp(this.targetSheenColor,n),i.emissive.lerp(this.targetEmissiveColor,n),i.emissiveIntensity=ht.lerp(i.emissiveIntensity,this.targetEmissiveIntensity,n),i.attenuationColor.lerp(this.targetAttenuationColor,n),i.attenuationDistance=ht.lerp(i.attenuationDistance,this.targetAttenuationDistance,n),i.envMapIntensity=ht.lerp(i.envMapIntensity,this.targetEnvMapIntensity,n),i.aoMapIntensity=ht.lerp(i.aoMapIntensity,this.targetAoIntensity,n);const r=ht.lerp(i.normalScale.x,this.targetBaseNormal,n);i.normalScale.set(r,r);const a=this.uniforms;a.uTriplanarScale.value=ht.lerp(a.uTriplanarScale.value,this.targetTriplanarScale,n),a.uMicroNormalStrength.value=ht.lerp(a.uMicroNormalStrength.value,this.targetMicroNormalStrength,n),a.uMicroAlbedoWeight.value=ht.lerp(a.uMicroAlbedoWeight.value,this.targetMicroAlbedoWeight,n),a.uMicroRoughnessWeight.value=ht.lerp(a.uMicroRoughnessWeight.value,this.targetMicroRoughnessWeight,n),a.uPressDarkening.value=ht.lerp(a.uPressDarkening.value,this.targetPressDarkening,n),a.uRimTranslucency.value=ht.lerp(a.uRimTranslucency.value,this.targetRimTranslucency,n),a.uSurfaceTint.value.lerp(this.targetSurfaceTint,n),a.uSurfaceTintStrength.value=ht.lerp(a.uSurfaceTintStrength.value,this.targetSurfaceTintStrength,n),a.uSaturationScale.value=ht.lerp(a.uSaturationScale.value,this.targetSaturationScale,n),a.uLightnessShift.value=ht.lerp(a.uLightnessShift.value,this.targetLightnessShift,n),a.uFlowIntensity.value=ht.lerp(a.uFlowIntensity.value,this.targetFlowIntensity,n),a.uTime.value+=t,a.uCompressionGlobal.value=ht.lerp(a.uCompressionGlobal.value,e,Math.min(1,t*10)),this.transitionPulse>.001?(this.transitionPulse*=Math.exp(-5.5*t),a.uTransitionGlow.value=this.transitionPulse):a.uTransitionGlow.value=0}dispose(){this.material.dispose()}}const xr=5,Gl=.96,Hl=.9;class rg{constructor(t){C(this,"livePhysics");C(this,"slimeStrands");C(this,"sandCompaction",0);C(this,"sandReshaping",!1);C(this,"dragAccumLength",0);this.livePhysics={...t},this.slimeStrands=Array.from({length:xr},(e,n)=>({active:!1,snappingBack:!1,anchorLocal:new L,tipLocal:new L,thicknessBias:n===0?1.15:.56+n*37%100*.0055,breakThresholdScale:.78+n*.095,tension:0,recoil:0}))}getEffectivePhysics(t,e){const n=Math.min(1,e*7.5);return this.livePhysics=tg(this.livePhysics,t,n),this.livePhysics}snapPhysics(t){this.livePhysics={...t}}onPressStart(t,e){if(this.dragAccumLength=0,this.sandReshaping=!1,e.deformationProfile.behaviorMode==="slime"){const n=Math.min(xr,Math.max(3,e.internalProfile.strandCount));for(let i=0;i<xr;i++){const r=this.slimeStrands[i];if(i<n){const a=i/n*Math.PI*2+.4,o=i===0?0:.055+i%3*.032;r.active=!0,r.snappingBack=!1,r.anchorLocal.set(t.x+Math.cos(a)*o,Math.max(.06,t.y+Math.sin(a*1.3)*.02),t.z+Math.sin(a)*o),r.tipLocal.copy(r.anchorLocal),r.tension=0,r.recoil=0}else r.active=!1,r.snappingBack=!1}}else this.clearSlimeStrands()}stepSlimeStrands(t,e,n,i,r,a,o,c){if(r.deformationProfile.behaviorMode!=="slime")return this.clearSlimeStrands(),{snappedCount:0,maxTension:0};const l=r.internalProfile.strandBreakLength||.56,h=r.internalProfile.strandMaxLength||.62,d=i.length();e&&(this.dragAccumLength+=d);const u=Math.cos(o),f=Math.sin(o);let g=0,v=0;for(let m=0;m<xr;m++){const p=this.slimeStrands[m];if(p.active)if(e&&!p.snappingBack){const M=m*1.85,x=m===0?0:.028+m*.008,y=n.x+Math.cos(M)*x+i.x*1.4,T=Math.max(.04,n.y+Math.sin(M)*.015+i.y*1.4),S=n.z+Math.sin(M)*x+i.z*1.4,P=Math.min(1,t*(14-m*1.1));if(p.tipLocal.x+=(y-p.tipLocal.x)*P,p.tipLocal.y+=(T-p.tipLocal.y)*P,p.tipLocal.z+=(S-p.tipLocal.z)*P,a){let _=p.tipLocal.x*u+p.tipLocal.z*f,A=-p.tipLocal.x*f+p.tipLocal.z*u;if(_=ht.clamp(_,-Gl,Gl),A=ht.clamp(A,-Hl,Hl),p.tipLocal.x=_*u-A*f,p.tipLocal.z=_*f+A*u,c&&c.version>0){const B=Math.max(.24,c.sampleDrapeY(_,A)-.022);p.tipLocal.y>B&&(p.tipLocal.y=B)}}const D=p.anchorLocal.distanceTo(p.tipLocal),b=l*p.breakThresholdScale;p.tension=ht.clamp(D/b,0,1.2),p.tension>v&&(v=p.tension),(D>b||D>h)&&(p.snappingBack=!0,p.recoil=0,g++)}else{p.snappingBack=!0;const M=e?11.5:5.2;p.tipLocal.lerp(p.anchorLocal,Math.min(1,t*M)),p.recoil=Math.min(1,p.recoil+t*(e?3.2:1.6));const x=p.anchorLocal.distanceTo(p.tipLocal);p.tension=ht.clamp(x/l,0,1),x<.03&&(e&&this.dragAccumLength>.08?(p.anchorLocal.copy(n),p.tipLocal.copy(n),p.snappingBack=!1,p.recoil=0):(p.active=!1,p.snappingBack=!1))}}return{snappedCount:g,maxTension:v}}clearSlimeStrands(){for(const t of this.slimeStrands)t.active=!1,t.snappingBack=!1,t.tension=0,t.recoil=0}triggerSandReshape(){this.sandReshaping=!0}stepSandCompaction(t){return this.sandReshaping&&(this.sandCompaction=Math.max(0,this.sandCompaction-t*2.1),this.sandCompaction<=.002&&(this.sandCompaction=0,this.sandReshaping=!1)),this.sandCompaction}}function _r(s,t){const e=Math.sin(s*127.1+t*311.7)*43758.5453123;return e-Math.floor(e)}function Sr(s,t){const e=Math.floor(s),n=Math.floor(t),i=s-e,r=t-n,a=i*i*(3-2*i),o=r*r*(3-2*r),c=_r(e,n),l=_r(e+1,n),h=_r(e,n+1),d=_r(e+1,n+1);return c+(l-c)*a+(h-c)*o+(c-l-h+d)*a*o}function Tr(s,t){return Sr(s,t)*.54+Sr(s*2.08+7.3,t*2.08-4.1)*.28+Sr(s*4.17-3.9,t*4.17+11.2)*.13+Sr(s*8.31+5.1,t*8.31+2.7)*.05}class ag{constructor(){C(this,"grid",64);C(this,"halfExtent",1.38);C(this,"rawTopY");C(this,"smoothTopY");C(this,"tempBuf");C(this,"version",0);const t=this.grid*this.grid;this.rawTopY=new Float32Array(t),this.smoothTopY=new Float32Array(t),this.tempBuf=new Float32Array(t)}clear(){this.rawTopY.fill(0),this.smoothTopY.fill(0),this.version=0}updateFromMesh(t,e){this.rawTopY.fill(0),t&&t.visible&&this.splatMesh(t),e&&e.visible&&this.splatMesh(e);const n=this.grid;this.smoothTopY.set(this.rawTopY);const r=this.halfExtent*2/(n-1)*.88,a=r*1.38;for(let o=1;o<n-1;o++){const c=o*n;for(let l=1;l<n-1;l++){const h=c+l;let d=this.smoothTopY[h];const u=this.smoothTopY[h-1]-r,f=this.smoothTopY[h-n]-r,g=this.smoothTopY[h-n-1]-a,v=this.smoothTopY[h-n+1]-a;u>d&&(d=u),f>d&&(d=f),g>d&&(d=g),v>d&&(d=v),this.smoothTopY[h]=d}}for(let o=n-2;o>=1;o--){const c=o*n;for(let l=n-2;l>=1;l--){const h=c+l;let d=this.smoothTopY[h];const u=this.smoothTopY[h+1]-r,f=this.smoothTopY[h+n]-r,g=this.smoothTopY[h+n+1]-a,v=this.smoothTopY[h+n-1]-a;u>d&&(d=u),f>d&&(d=f),g>d&&(d=g),v>d&&(d=v),this.smoothTopY[h]=d}}for(let o=0;o<6;o++){for(let c=1;c<n-1;c++){const l=c*n;for(let h=1;h<n-1;h++){const d=l+h,u=this.smoothTopY[d-1]*.25+this.smoothTopY[d]*.5+this.smoothTopY[d+1]*.25;this.tempBuf[d]=Math.max(this.rawTopY[d],u)}}for(let c=1;c<n-1;c++){const l=c*n;for(let h=1;h<n-1;h++){const d=l+h,u=this.tempBuf[d-n]*.25+this.tempBuf[d]*.5+this.tempBuf[d+n]*.25;this.smoothTopY[d]=Math.max(this.rawTopY[d],u)}}}this.version++}splatMesh(t){const e=t.geometry.attributes.position;if(!e)return;t.updateMatrixWorld(!1);const n=t.matrixWorld.elements,i=e.array,r=e.count,a=this.grid,o=(a-1)/(this.halfExtent*2),c=-this.halfExtent;for(let l=0;l<r;l++){const h=l*3,d=i[h],u=i[h+1],f=i[h+2],g=n[0]*d+n[4]*u+n[8]*f+n[12],v=n[1]*d+n[5]*u+n[9]*f+n[13],m=n[2]*d+n[6]*u+n[10]*f+n[14],p=Math.round((g-c)*o),M=Math.round((m-c)*o);if(p<1||p>=a-1||M<1||M>=a-1)continue;const x=M*a+p;v>this.rawTopY[x]&&(this.rawTopY[x]=v),v*.94>this.rawTopY[x-1]&&(this.rawTopY[x-1]=v*.94),v*.94>this.rawTopY[x+1]&&(this.rawTopY[x+1]=v*.94),v*.94>this.rawTopY[x-a]&&(this.rawTopY[x-a]=v*.94),v*.94>this.rawTopY[x+a]&&(this.rawTopY[x+a]=v*.94)}}sampleHardTopY(t,e){return this.bilinear(this.rawTopY,t,e)}sampleDrapeY(t,e){return this.bilinear(this.smoothTopY,t,e)}bilinear(t,e,n){const i=this.grid,r=(e+this.halfExtent)/(this.halfExtent*2)*(i-1),a=(n+this.halfExtent)/(this.halfExtent*2)*(i-1);if(r<=0||r>=i-1||a<=0||a>=i-1)return 0;const o=Math.floor(r),c=Math.floor(a),l=r-o,h=a-c,d=c*i+o,u=t[d],f=t[d+1],g=t[d+i],v=t[d+i+1];return u*(1-l)*(1-h)+f*l*(1-h)+g*(1-l)*h+v*l*h}}class og{constructor(){C(this,"frontGeometry");C(this,"backGeometry");C(this,"sealEdgesGeometry");C(this,"halfX",1.24);C(this,"halfZ",1.18);C(this,"sealMargin",.11);C(this,"innerChamberHalfX",1.06);C(this,"innerChamberHalfZ",1.01);C(this,"segs",58);C(this,"gridCount");C(this,"baseX");C(this,"baseZ");C(this,"chamberMask");C(this,"cornerCurl");C(this,"slackNoise");C(this,"sealRipple");C(this,"curX");C(this,"curY");C(this,"curZ");C(this,"velX");C(this,"velY");C(this,"velZ");C(this,"indentY");C(this,"indentVelY");C(this,"dragOffX");C(this,"dragOffZ");C(this,"initialized",!1);C(this,"normalSkip",0);C(this,"lastFieldVersion",-1);C(this,"isSleeping",!1);this.gridCount=(this.segs+1)*(this.segs+1),this.baseX=new Float32Array(this.gridCount),this.baseZ=new Float32Array(this.gridCount),this.chamberMask=new Float32Array(this.gridCount),this.cornerCurl=new Float32Array(this.gridCount),this.slackNoise=new Float32Array(this.gridCount),this.sealRipple=new Float32Array(this.gridCount),this.curX=new Float32Array(this.gridCount),this.curY=new Float32Array(this.gridCount),this.curZ=new Float32Array(this.gridCount),this.velX=new Float32Array(this.gridCount),this.velY=new Float32Array(this.gridCount),this.velZ=new Float32Array(this.gridCount),this.indentY=new Float32Array(this.gridCount),this.indentVelY=new Float32Array(this.gridCount),this.dragOffX=new Float32Array(this.gridCount),this.dragOffZ=new Float32Array(this.gridCount);const{front:t,back:e,seal:n}=this.buildSeparateGeometries();this.frontGeometry=t,this.backGeometry=e,this.sealEdgesGeometry=n}buildSeparateGeometries(){const t=new Float32Array(this.gridCount*3),e=new Float32Array(this.gridCount*3),n=new Float32Array(this.gridCount*2),i=this.halfX-this.sealMargin,r=this.halfZ-this.sealMargin,a=.22;for(let g=0;g<=this.segs;g++){const v=g/this.segs,m=v*2-1;for(let p=0;p<=this.segs;p++){const M=p/this.segs,x=M*2-1,y=g*(this.segs+1)+p;let T=x*this.halfX,S=m*this.halfZ;const P=Math.max(0,Math.abs(T)-(this.halfX-a)),D=Math.max(0,Math.abs(S)-(this.halfZ-a)),b=Math.hypot(P,D);if(b>a){const z=a/b;T=Math.sign(T)*(this.halfX-a+P*z),S=Math.sign(S)*(this.halfZ-a+D*z)}const _=Math.max(Math.abs(x),Math.abs(m)),A=(Tr(M*5.2+1.2,v*5.2-2.3)-.5)*.02*_;T+=A,S+=A*.85,this.baseX[y]=T,this.baseZ[y]=S;const B=ht.clamp((i-Math.abs(T))/.14,0,1),N=ht.clamp((r-Math.abs(S))/.14,0,1),V=ht.smoothstep(B*N,0,1);this.chamberMask[y]=V;const q=Math.pow(ht.clamp((Math.abs(x)*Math.abs(m)-.34)/.66,0,1),1.6),W=T>0&&S>0?1.1:T<0&&S>0?.55:T>0&&S<0?.8:.38,Z=Math.sin((Math.abs(T)-Math.abs(S))*11.5+W*2)*.013*q;this.cornerCurl[y]=q*.052*W+Z+(Tr(T*2.1+4.1,S*2.1-1.7)-.45)*.022*(1-V*.6);const Y=(Tr(T*2+3.4,S*2+6.7)-.5)*.5,ct=Tr(T*3.6+Y,S*3.6-Y)-.5,ft=Math.sin(T*5+S*4.2+Y*5)*.3;this.slackNoise[y]=(ct*.048+ft*.016)*V;const F=Math.abs(T)>i,$=Math.abs(S)>r;this.sealRipple[y]=(F?Math.sin(S*46)*.0022:0)+($?Math.sin(T*46)*.0022:0);const ut=.02+this.cornerCurl[y]+this.sealRipple[y],U=Math.max(.006,ut*(1-V)+.008*V);this.curX[y]=T,this.curY[y]=ut+.02,this.curZ[y]=S,t[y*3]=T,t[y*3+1]=this.curY[y],t[y*3+2]=S,e[y*3]=T,e[y*3+1]=U,e[y*3+2]=S,n[y*2]=T/(this.halfX*2)+.5,n[y*2+1]=S/(this.halfZ*2)+.5}}const o=[],c=[],l=[];for(let g=0;g<this.segs;g++)for(let v=0;v<this.segs;v++){const m=g*(this.segs+1)+v,p=m+1,M=m+(this.segs+1),x=M+1;o.push(m,M,p,p,M,x),c.push(m,M,p,p,M,x),(this.chamberMask[m]+this.chamberMask[p]+this.chamberMask[M]+this.chamberMask[x])*.25<.72&&l.push(m,M,p,p,M,x)}const h=new Ue;h.setAttribute("position",new re(t,3)),h.setAttribute("uv",new re(n,2)),h.setIndex(o),h.computeVertexNormals();const d=new Ue;d.setAttribute("position",new re(e,3)),d.setAttribute("uv",new re(new Float32Array(n),2)),d.setIndex(c),d.computeVertexNormals();const u=new Float32Array(e);for(let g=0;g<this.gridCount;g++)u[g*3+1]+=.003;const f=new Ue;return f.setAttribute("position",new re(u,3)),f.setAttribute("uv",new re(new Float32Array(n),2)),f.setIndex(l),f.computeVertexNormals(),{front:h,back:d,seal:f}}applyTapPulse(t,e){this.isSleeping=!1;const n=t.x,i=t.z,r=.44,a=1/(2*r*r*.32);for(let o=0;o<this.gridCount;o++){const c=this.baseX[o]-n,l=this.baseZ[o]-i,h=c*c+l*l;if(h>r*r*4)continue;const d=Math.exp(-h*a)*this.chamberMask[o];this.indentVelY[o]-=e*2.2*d}}step(t,e,n,i,r,a,o,c=0){if(e.version===0)return;const l=e.version!==this.lastFieldVersion;if(this.isSleeping&&!n&&!l&&c<.002)return;this.isSleeping=!1,this.lastFieldVersion=e.version;const h=Math.min(t,.04),d=this.frontGeometry.attributes.position,u=d.array,f=88,g=13.5,v=o?.filmFollowRate??14,m=o?.filmRecoveryBoost??1,p=o?.filmPhaseLag??.1,M=o?.filmWrinkleScale??1,x=o?.filmDragCoupling??.56,y=o?.bulgeLiftScale??1,T=o?.containPadding??.016,S=54*m,P=9.8*(1-p*.28),D=Math.hypot(r.x,r.z),b=n?1-Math.exp(-(a+.06)*4):0;let _=0;for(let A=0;A<this.gridCount;A++){const B=this.baseX[A],N=this.baseZ[A],V=this.chamberMask[A],q=e.sampleHardTopY(B,N),W=e.sampleDrapeY(B,N),Z=ht.smoothstep(q,.04,.34),Y=.021+this.cornerCurl[A]+this.sealRipple[A],ct=Math.hypot(B,N),ft=c>.002?Math.max(0,1-ct/.92)*c*y*.85*V:0,F=Math.max(q+T+.002,W+(.022*y+ft)*V),$=Math.atan2(N,B),ut=V*(1-Z*.65)*ht.smoothstep(ct,.16,.58),U=Z*(1-Z)*4*V,z=(-.011*U+Math.sin($*14+this.slackNoise[A]*26)*.006*U)*M,X=(Math.sin($*10+ct*2.8+this.slackNoise[A]*32)*.015+Math.cos($*15-ct*3.8)*.008)*ut*(.75+M*.25),Q=Math.sin(B*4.6-N*3.9+this.slackNoise[A]*18)*.007*Z*M,rt=this.slackNoise[A]*(1-Z*.78);let dt=Y*(1-V)+Math.max(Y+.005,F+X+Q+z+rt)*V;if(n){const I=B-i.x,Et=N-i.z,nt=I*I+Et*Et,mt=.45;if(nt<mt*mt*5.6){const pt=Math.sqrt(nt),bt=Math.exp(-nt/(2*mt*mt*.28))*V,vt=-(.075+.135*b)*bt;if(this.indentY[A]+=(vt-this.indentY[A])*Math.min(1,h*v),this.indentVelY[A]*=.74,pt>.07&&pt<mt*2.25){const E=Math.sin((pt-.07)/(mt*2.18)*Math.PI),k=Math.atan2(Et,I),J=Math.min(1.4,D*9.5);dt+=(Math.sin(k*9+J*1.4)*(.018+.014*J)+Math.cos(k*14-pt*6.5)*.007*J)*E*(.35+.65*b)*M*V}const w=Math.exp(-nt/(2*mt*mt*.68))*V;this.dragOffX[A]+=(r.x*x*w-this.dragOffX[A])*Math.min(1,h*9.5),this.dragOffZ[A]+=(r.z*x*w-this.dragOffZ[A])*Math.min(1,h*9.5)}}else{const I=-S*this.indentY[A]-P*this.indentVelY[A];this.indentVelY[A]+=I*h,this.indentY[A]+=this.indentVelY[A]*h;const Et=Math.exp(-7.5*h);this.dragOffX[A]*=Et,this.dragOffZ[A]*=Et}const xt=B+this.dragOffX[A],Ot=N+this.dragOffZ[A];let it=dt+this.indentY[A];if(q>.015){const I=q+T;it<I&&(it=I,this.indentY[A]<0&&(this.indentY[A]*=.55))}if(!this.initialized)this.curX[A]=xt,this.curY[A]=it,this.curZ[A]=Ot;else{const I=f*(xt-this.curX[A])-g*this.velX[A],Et=f*(it-this.curY[A])-g*this.velY[A],nt=f*(Ot-this.curZ[A])-g*this.velZ[A];this.velX[A]+=I*h,this.velY[A]+=Et*h,this.velZ[A]+=nt*h,this.curX[A]+=this.velX[A]*h,this.curY[A]+=this.velY[A]*h,this.curZ[A]+=this.velZ[A]*h,q>.015&&this.curY[A]<q+T-.002&&(this.curY[A]=q+T-.002,this.velY[A]<0&&(this.velY[A]=0)),this.curY[A]<.012&&(this.curY[A]=.012,this.velY[A]<0&&(this.velY[A]=0))}const lt=A*3;u[lt]=this.curX[A],u[lt+1]=this.curY[A],u[lt+2]=this.curZ[A],_+=Math.abs(this.velX[A])+Math.abs(this.velY[A])+Math.abs(this.velZ[A])+Math.abs(this.indentY[A])+Math.abs(this.dragOffX[A])+Math.abs(this.dragOffZ[A])}this.initialized=!0,d.needsUpdate=!0,this.normalSkip++,(n||l||this.normalSkip%2===0)&&this.frontGeometry.computeVertexNormals(),!n&&!l&&_<.002&&(this.frontGeometry.computeVertexNormals(),this.isSleeping=!0)}reset(){this.velX.fill(0),this.velY.fill(0),this.velZ.fill(0),this.indentY.fill(0),this.indentVelY.fill(0),this.dragOffX.fill(0),this.dragOffZ.fill(0),this.initialized=!1,this.lastFieldVersion=-1,this.isSleeping=!1}dispose(){this.frontGeometry.dispose(),this.backGeometry.dispose(),this.sealEdgesGeometry.dispose()}}function cg(){const e=document.createElement("canvas");e.width=1024,e.height=1024;const n=e.getContext("2d"),i=document.createElement("canvas");i.width=1024,i.height=1024;const r=i.getContext("2d"),a=document.createElement("canvas");a.width=1024,a.height=1024;const o=a.getContext("2d");n.fillStyle="#808080",n.fillRect(0,0,1024,1024),r.fillStyle="#222222",r.fillRect(0,0,1024,1024),o.fillStyle="#000000",o.fillRect(0,0,1024,1024);const c=(T,S,P)=>{T.strokeStyle=S,T.lineWidth=P,T.strokeRect(P*.5,P*.5,1024-P,1024-P)};c(o,"#9E9E9E",54),c(r,"#747474",54),o.strokeStyle="#FFFFFF",o.lineWidth=3.5,o.strokeRect(54*.38,54*.38,1024-54*.76,1024-54*.76),o.strokeRect(54*.72,54*.72,1024-54*1.44,1024-54*1.44),o.strokeStyle="#D4D4D4",o.lineWidth=2.5,o.strokeRect(54*.98,54*.98,1024-54*1.96,1024-54*1.96),n.strokeStyle="#EFEFEF",n.lineWidth=4,n.strokeRect(54*.38,54*.38,1024-54*.76,1024-54*.76),n.strokeRect(54*.72,54*.72,1024-54*1.44,1024-54*1.44),n.strokeStyle="#585858",n.lineWidth=2.2,n.strokeRect(54*.55,54*.55,1024-54*1.1,1024-54*1.1);for(let T=44;T<980;T+=11){const S=Math.floor(T/11)%2===0?0:4.5;for(const P of[12,24,36,46]){const D=(b,_)=>{n.fillStyle="#E2E2E2",n.beginPath(),n.arc(b,_,1.9,0,Math.PI*2),n.fill(),o.fillStyle="#ECECEC",o.beginPath(),o.arc(b,_,1.9,0,Math.PI*2),o.fill()};D(T+S,P),D(T+S,1024-P),D(P,T+S),D(1024-P,T+S)}}const l=[[[48,48],[195,58],[78,178]],[[976,48],[836,66],[956,185]],[[48,976],[182,960],[66,834]],[[976,976],[819,964],[950,849]]];o.save(),o.filter="blur(5px)";for(const T of l)o.fillStyle="rgba(135, 135, 135, 0.34)",o.beginPath(),o.moveTo(T[0][0],T[0][1]),o.lineTo(T[1][0],T[1][1]),o.lineTo(T[2][0],T[2][1]),o.closePath(),o.fill();o.restore();const h=[[62,86,336,318,10],[956,78,652,312,11],[78,942,352,676,11],[944,932,636,686,10],[125,625,312,898,7.5],[728,118,924,372,8.5],[215,92,492,248,7.5],[538,768,848,908,7.5],[258,422,442,342,6.5],[588,648,778,532,6.5],[58,162,186,62,5.5],[962,172,842,66,5.5],[62,846,178,960,5.5],[958,856,828,962,5.5]];n.filter="blur(4px)";for(const[T,S,P,D,b]of h)n.strokeStyle="rgba(235, 235, 235, 0.55)",n.lineWidth=b,n.lineCap="round",n.beginPath(),n.moveTo(T,S),n.lineTo(P,D),n.stroke(),n.strokeStyle="rgba(35, 35, 35, 0.45)",n.lineWidth=b*.65,n.beginPath(),n.moveTo(T+6,S+5),n.lineTo(P+6,D+5),n.stroke();n.filter="none";const d=n.getImageData(0,0,1024,1024).data,u=document.createElement("canvas");u.width=1024,u.height=1024;const f=u.getContext("2d"),g=f.createImageData(1024,1024),v=g.data,m=2.6,p=(T,S)=>d[(Math.max(0,Math.min(1023,S))*1024+Math.max(0,Math.min(1023,T)))*4]/255;for(let T=0;T<1024;T++)for(let S=0;S<1024;S++){const P=(p(S+1,T-1)+2*p(S+1,T)+p(S+1,T+1)-(p(S-1,T-1)+2*p(S-1,T)+p(S-1,T+1)))*m,D=(p(S-1,T+1)+2*p(S,T+1)+p(S+1,T+1)-(p(S-1,T-1)+2*p(S,T-1)+p(S+1,T-1)))*m,b=1/Math.sqrt(P*P+D*D+1),_=(T*1024+S)*4;v[_]=Math.round((-P*b*.5+.5)*255),v[_+1]=Math.round((-D*b*.5+.5)*255),v[_+2]=Math.round((b*.5+.5)*255),v[_+3]=255}f.putImageData(g,0,0);const M=new ye(u);M.anisotropy=8;const x=new ye(i);x.anisotropy=4;const y=new ye(a);return y.anisotropy=8,{normalMap:M,roughnessMap:x,sealMaskMap:y}}class lg{constructor(){C(this,"width",512);C(this,"height",512);C(this,"colorCanvas");C(this,"colorCtx");C(this,"bumpCanvas");C(this,"bumpCtx");C(this,"colorTexture");C(this,"bumpTexture");this.colorCanvas=document.createElement("canvas"),this.colorCanvas.width=this.width,this.colorCanvas.height=this.height,this.colorCtx=this.colorCanvas.getContext("2d"),this.bumpCanvas=document.createElement("canvas"),this.bumpCanvas.width=this.width,this.bumpCanvas.height=this.height,this.bumpCtx=this.bumpCanvas.getContext("2d"),this.colorTexture=new ye(this.colorCanvas),this.colorTexture.wrapS=ce,this.colorTexture.wrapT=xe,this.colorTexture.colorSpace=le,this.bumpTexture=new ye(this.bumpCanvas),this.bumpTexture.wrapS=ce,this.bumpTexture.wrapT=xe,this.clear()}clear(){X0(this.colorCtx,this.bumpCtx,this.width,this.height),this.colorTexture.needsUpdate=!0,this.bumpTexture.needsUpdate=!0}addCrackAtUV(t,e,n,i){const r=(t%1+1)%1*this.width,a=(1-Math.max(.02,Math.min(.98,e)))*this.height,o=.72+n*.58+i*.65,c=4+Math.floor(Math.random()*4+n*2),l=h=>{const d=(14+n*20)*o,u=this.colorCtx.createRadialGradient(r+h,a,1,r+h,a,d);u.addColorStop(0,"rgba(255, 250, 238, 0.72)"),u.addColorStop(.5,"rgba(255, 232, 188, 0.28)"),u.addColorStop(1,"rgba(255, 232, 188, 0)"),this.colorCtx.fillStyle=u,this.colorCtx.beginPath(),this.colorCtx.arc(r+h,a,d,0,Math.PI*2),this.colorCtx.fill()};l(0),r<70&&l(this.width),r>this.width-70&&l(-this.width);for(let h=0;h<c;h++){const d=h/c*Math.PI*2+(Math.random()-.5)*.65,u=(28+Math.random()*58)*o,f=1.15+n*1.15;this.traceFissure(r,a,d,u,f,2)}this.colorTexture.needsUpdate=!0,this.bumpTexture.needsUpdate=!0}traceFissure(t,e,n,i,r,a){let o=t,c=e,l=n;const h=Math.max(4,Math.floor(i/10)),d=i/h,u=[[o,c]];for(let m=0;m<h;m++)if(l+=(Math.random()-.5)*.76,o+=Math.cos(l)*d,c+=Math.sin(l)*d,c=Math.max(4,Math.min(this.height-4,c)),u.push([o,c]),a>0&&m>0&&m<h-1&&Math.random()<.45){const p=Math.random()>.5?1:-1,M=l+p*(.45+Math.random()*.68);this.traceFissure(o,c,M,i*(.36+Math.random()*.34),r*.65,a-1)}const f=m=>{this.colorCtx.beginPath(),this.colorCtx.moveTo(u[0][0]+m,u[0][1]);for(let p=1;p<u.length;p++)this.colorCtx.lineTo(u[p][0]+m,u[p][1]);this.colorCtx.strokeStyle="rgba(255, 250, 238, 0.88)",this.colorCtx.lineWidth=r+2.2,this.colorCtx.lineCap="round",this.colorCtx.lineJoin="round",this.colorCtx.stroke(),this.colorCtx.beginPath(),this.colorCtx.moveTo(u[0][0]+m,u[0][1]);for(let p=1;p<u.length;p++)this.colorCtx.lineTo(u[p][0]+m,u[p][1]);this.colorCtx.strokeStyle="rgba(104, 40, 12, 0.92)",this.colorCtx.lineWidth=Math.max(.8,r*.75),this.colorCtx.stroke(),this.bumpCtx.beginPath(),this.bumpCtx.moveTo(u[0][0]+m,u[0][1]);for(let p=1;p<u.length;p++)this.bumpCtx.lineTo(u[p][0]+m,u[p][1]);this.bumpCtx.strokeStyle="rgba(232, 232, 232, 0.82)",this.bumpCtx.lineWidth=r+2,this.bumpCtx.stroke(),this.bumpCtx.beginPath(),this.bumpCtx.moveTo(u[0][0]+m,u[0][1]);for(let p=1;p<u.length;p++)this.bumpCtx.lineTo(u[p][0]+m,u[p][1]);this.bumpCtx.strokeStyle="rgba(18, 18, 18, 0.95)",this.bumpCtx.lineWidth=Math.max(.9,r),this.bumpCtx.stroke()};f(0);const g=Math.min(...u.map(m=>m[0])),v=Math.max(...u.map(m=>m[0]));g<10&&f(this.width),v>this.width-10&&f(-this.width)}dispose(){this.colorTexture.dispose(),this.bumpTexture.dispose()}}const Ve=["#C95A10","#E07B1A","#A53B09","#EE9828","#B8480C","#8B2B06","#D86C14","#F2AC38","#CC6212","#9E3608"],ji=["#F4B644","#E58A20","#CF6412","#F8CC6C","#B94D0C","#FFE099"];function hg(){return[{pts:[[-.27,-.11],[-.04,-.17],[.2,-.12],[.28,.03],[.14,.14],[-.02,.1],[-.2,.16]],depth:.015,curve:.48},{pts:[[-.25,-.14],[.05,-.16],[.27,-.06],[.21,.09],[.04,.16],[-.16,.12],[-.26,.01]],depth:.014,curve:.44},{pts:[[-.3,-.08],[-.08,-.15],[.17,-.11],[.29,.02],[.12,.12],[-.11,.15],[-.24,.06]],depth:.016,curve:.52},{pts:[[-.24,-.12],[.02,-.18],[.24,-.08],[.19,.11],[-.05,.15],[-.23,.04]],depth:.014,curve:.42},{pts:[[-.28,-.06],[-.03,-.14],[.22,-.13],[.26,.04],[.06,.08],[.09,.17],[-.18,.12]],depth:.015,curve:.46},{pts:[[-.26,-.1],[.09,-.15],[.28,-.02],[.15,.14],[-.1,.13],[-.25,.02]],depth:.013,curve:.4},{pts:[[-.22,-.09],[.04,-.13],[.25,-.03],[.11,.08],[-.08,.14],[-.19,.03]],depth:.01,curve:.24},{pts:[[-.28,-.05],[.02,-.09],[.27,-.01],[.14,.07],[-.12,.08]],depth:.009,curve:.22},{pts:[[-.2,-.12],[.06,-.1],[.22,-.02],[.14,.13],[-.04,.09],[-.18,.05]],depth:.011,curve:.28},{pts:[[-.17,-.09],[.08,-.12],[.19,.02],[.02,.13],[-.15,.06]],depth:.0085,curve:.18},{pts:[[-.24,-.04],[.01,-.13],[.22,-.06],[.12,.06],[.18,.13],[-.09,.09]],depth:.0105,curve:.26},{pts:[[-.25,-.03],[-.04,-.08],[.19,-.11],[.23,.01],[.04,.04],[-.16,.09]],depth:.009,curve:.2},{pts:[[-.19,-.13],[.11,-.14],[.21,.05],[.03,.12],[-.12,.08],[-.21,-.02]],depth:.011,curve:.3},{pts:[[-.21,-.06],[.12,-.11],[.25,.03],[-.04,.11]],depth:.0085,curve:.18}].map((t,e)=>{const n=new mo;n.moveTo(t.pts[0][0],t.pts[0][1]);for(let a=1;a<t.pts.length;a++)n.lineTo(t.pts[a][0],t.pts[a][1]);n.closePath();const i=new dr(n,{depth:t.depth,bevelEnabled:!0,bevelThickness:t.depth*.28,bevelSize:.004,bevelSegments:2}),r=i.attributes.position;for(let a=0;a<r.count;a++){const o=r.getX(a),c=r.getY(a),l=r.getZ(a),h=-(o*o+c*c)*t.curve+o*c*.09*(e%2===0?1:-1);r.setZ(a,l+h)}return i.center(),i.computeVertexNormals(),i})}function ug(){const s=new mo;s.moveTo(-.085,-.038),s.lineTo(.018,-.055),s.lineTo(.095,-.012),s.lineTo(.045,.048),s.lineTo(-.035,.056),s.lineTo(-.078,.015),s.closePath();const t=new dr(s,{depth:.006,bevelEnabled:!0,bevelThickness:.002,bevelSize:.0025,bevelSegments:1});return t.center(),t.computeVertexNormals(),t}function dg(){const s=new fr(.022,0),t=s.attributes.position;for(let e=0;e<t.count;e++){const n=t.getX(e),i=t.getY(e),r=t.getZ(e),a=.72+e*37%100*.0055;t.setXYZ(e,n*a*1.15,i*a*.72,r*a*.95)}return s.computeVertexNormals(),s}let br=1,Ji=1;function fg(s,t,e){const n=[],i=[];for(let c=0;c<1;c++){const l=new L((Math.random()-.5)*.65,.28+Math.random()*.34,(Math.random()-.5)*.65),h=t.clone().multiplyScalar(.32+Math.random()*.28).add(l);n.push({id:br++,position:s.clone().addScaledVector(t,.028),velocity:h,rotation:new ge(Math.random()*3,Math.random()*3,Math.random()*3),angularVelocity:new L((Math.random()-.5)*7.5,(Math.random()-.5)*7.5,(Math.random()-.5)*7.5),scale:.28+Math.random()*.14,tier:1,variant:6+Math.floor(Math.random()*8),color:Ve[Math.floor(Math.random()*Ve.length)],opacity:.48+Math.random()*.2,releaseDelay:0,released:!0,settled:!1,bounceCount:0})}const a=3;for(let c=0;c<a;c++)i.push({id:Ji++,position:s.clone().addScaledVector(t,.025).add(new L((Math.random()-.5)*.12,.02,(Math.random()-.5)*.12)),velocity:t.clone().multiplyScalar(.3+Math.random()*.35).add(new L((Math.random()-.5)*.7,.3+Math.random()*.35,(Math.random()-.5)*.7)),rotation:new ge(Math.random()*6,Math.random()*6,Math.random()*6),angularVelocity:new L((Math.random()-.5)*10,(Math.random()-.5)*10,(Math.random()-.5)*10),scale:new L(.75+Math.random()*.65,.7+Math.random()*.5,.75+Math.random()*.65),tier:2,color:new Dt(Ve[Math.floor(Math.random()*Ve.length)]),releaseDelay:c*.015,released:c===0,settled:!1});const o=6;for(let c=0;c<o;c++)i.push({id:Ji++,position:s.clone().addScaledVector(t,.02).add(new L((Math.random()-.5)*.16,.02,(Math.random()-.5)*.16)),velocity:t.clone().multiplyScalar(.25+Math.random()*.4).add(new L((Math.random()-.5)*.85,.25+Math.random()*.4,(Math.random()-.5)*.85)),rotation:new ge(Math.random()*6,Math.random()*6,Math.random()*6),angularVelocity:new L((Math.random()-.5)*12,(Math.random()-.5)*12,(Math.random()-.5)*12),scale:new L().setScalar(.6+Math.random()*.9),tier:3,color:new Dt(ji[Math.floor(Math.random()*ji.length)]),releaseDelay:.02+c*.012,released:!1,settled:!1});return{shards:n,crumbs:i}}function pg(s,t,e){const n=[],i=[],r=Math.PI*(3-Math.sqrt(5)),a=new L,o=(u,f,g=.45)=>{const v=1-u/Math.max(1,f-1)*1.65,m=Math.sqrt(Math.max(.02,1-v*v)),p=r*u+(Math.random()-.5)*g,M=Math.cos(p)*m,x=Math.sin(p)*m,y=Math.max(-.42,v),T=Fl(M,y,x,a,1.052).clone();return T.y+=e,T.y=Math.max(t+.06,T.y),T},c=11;for(let u=0;u<c;u++){const f=o(u,c,.35),g=f.distanceTo(s),v=new L(f.x,Math.max(.05,f.y-e),f.z).normalize(),m=f.clone().sub(s).normalize(),p=.28+Math.random()*.28+.14/Math.max(.35,g),M=v.multiplyScalar(p*.72).addScaledVector(m,p*.32);M.y=Math.max(.12,Math.min(.54,M.y+.2+Math.random()*.16)),n.push({id:br++,position:f,velocity:M,rotation:new ge(Math.random()*6,Math.random()*6,Math.random()*6),angularVelocity:new L((Math.random()-.5)*5.2,(Math.random()-.5)*5.2,(Math.random()-.5)*5.2),scale:.7+Math.random()*.26,tier:0,variant:u%6,color:Ve[u%Ve.length],opacity:.56+Math.random()*.14,releaseDelay:Math.min(.09,g*.055),released:g<.45,settled:!1,bounceCount:0})}const l=24;for(let u=0;u<l;u++){const f=o(u,l,.55),g=f.distanceTo(s),v=new L(f.x,Math.max(.05,f.y-e),f.z).normalize(),m=f.clone().sub(s).normalize(),p=.34+Math.random()*.36+.18/Math.max(.32,g),M=v.multiplyScalar(p*.68).addScaledVector(m,p*.38);M.y=Math.max(.16,Math.min(.68,M.y+.26+Math.random()*.22)),n.push({id:br++,position:f,velocity:M,rotation:new ge(Math.random()*6,Math.random()*6,Math.random()*6),angularVelocity:new L((Math.random()-.5)*7.2,(Math.random()-.5)*7.2,(Math.random()-.5)*7.2),scale:.36+Math.random()*.24,tier:1,variant:6+u%8,color:Ve[(u+3)%Ve.length],opacity:.46+Math.random()*.2,releaseDelay:.05+Math.min(.16,g*.09),released:!1,settled:!1,bounceCount:0})}const h=38;for(let u=0;u<h;u++){const f=o(u,h,.72),g=f.distanceTo(s),v=new L(f.x,Math.max(.05,f.y-e),f.z).normalize(),m=.38+Math.random()*.44,p=v.multiplyScalar(m);p.x+=(Math.random()-.5)*.35,p.z+=(Math.random()-.5)*.35,p.y=.22+Math.random()*.45,i.push({id:Ji++,position:f,velocity:p,rotation:new ge(Math.random()*6,Math.random()*6,Math.random()*6),angularVelocity:new L((Math.random()-.5)*9,(Math.random()-.5)*9,(Math.random()-.5)*9),scale:new L(.72+Math.random()*.75,.65+Math.random()*.6,.72+Math.random()*.75),tier:2,color:new Dt(Ve[u%Ve.length]),releaseDelay:.11+Math.min(.22,g*.12)+Math.random()*.04,released:!1,settled:!1})}const d=68;for(let u=0;u<d;u++){const f=o(u,d,.9),g=f.distanceTo(s),v=new L(f.x,Math.max(.05,f.y-e),f.z).normalize(),m=.35+Math.random()*.52,p=v.multiplyScalar(m);p.x+=(Math.random()-.5)*.48,p.z+=(Math.random()-.5)*.48,p.y=.24+Math.random()*.52;const M=.55+Math.random()*.95;i.push({id:Ji++,position:f,velocity:p,rotation:new ge(Math.random()*6,Math.random()*6,Math.random()*6),angularVelocity:new L((Math.random()-.5)*12,(Math.random()-.5)*12,(Math.random()-.5)*12),scale:new L(M,M*.75,M*(.8+Math.random()*.4)),tier:3,color:new Dt(ji[u%ji.length]),releaseDelay:.18+Math.min(.26,g*.14)+Math.random()*.06,released:!1,settled:!1})}return{shards:n,crumbs:i}}function mg(s){const t=[],e=[];if(s.tier===0){const r=2+Math.floor(Math.random()*2);for(let a=0;a<r;a++){const o=a/r*Math.PI*2+Math.random()*.8,c=.36+Math.random()*.36;t.push({id:br++,position:s.position.clone().add(new L(Math.cos(o)*.05,.025,Math.sin(o)*.05)),velocity:new L(Math.cos(o)*c,.38+Math.random()*.28,Math.sin(o)*c),rotation:new ge(Math.random()*6,Math.random()*6,Math.random()*6),angularVelocity:new L((Math.random()-.5)*8,(Math.random()-.5)*8,(Math.random()-.5)*8),scale:s.scale*(.52+Math.random()*.14),tier:1,variant:6+(s.variant+a*2)%8,color:Ve[(s.id+a)%Ve.length],opacity:.48+Math.random()*.18,releaseDelay:0,released:!0,settled:!1,bounceCount:0})}}const n=s.tier===0?3:4;for(let r=0;r<n;r++){const a=Math.random()*Math.PI*2,o=.32+Math.random()*.45;e.push({id:Ji++,position:s.position.clone().add(new L(Math.cos(a)*.04,.02,Math.sin(a)*.04)),velocity:new L(Math.cos(a)*o,.35+Math.random()*.35,Math.sin(a)*o),rotation:new ge(Math.random()*6,Math.random()*6,Math.random()*6),angularVelocity:new L((Math.random()-.5)*11,(Math.random()-.5)*11,(Math.random()-.5)*11),scale:new L(.65+Math.random()*.55,.6+Math.random()*.45,.65+Math.random()*.55),tier:2,color:new Dt(Ve[(s.id+r)%Ve.length]),releaseDelay:0,released:!0,settled:!1})}const i=s.tier===0?7:10;for(let r=0;r<i;r++){const a=Math.random()*Math.PI*2,o=.35+Math.random()*.58,c=.55+Math.random()*.85;e.push({id:Ji++,position:s.position.clone().add(new L((Math.random()-.5)*.08,.02,(Math.random()-.5)*.08)),velocity:new L(Math.cos(a)*o,.4+Math.random()*.45,Math.sin(a)*o),rotation:new ge(Math.random()*6,Math.random()*6,Math.random()*6),angularVelocity:new L((Math.random()-.5)*14,(Math.random()-.5)*14,(Math.random()-.5)*14),scale:new L(c,c*.72,c),tier:3,color:new Dt(ji[r%ji.length]),releaseDelay:0,released:!0,settled:!1})}return{children:t,crumbs:e}}const Er=36,Wl=35,rn=42,an=(rn+1)*(rn+1),wr=.016,Zn=.96,$n=.9;function Ar(s,t){const e=Math.sin(s*127.1+t*311.7)*43758.5453123;return e-Math.floor(e)}function Xl(s,t){const e=Math.floor(s),n=Math.floor(t),i=s-e,r=t-n,a=i*i*(3-2*i),o=r*r*(3-2*r),c=Ar(e,n),l=Ar(e+1,n),h=Ar(e,n+1),d=Ar(e+1,n+1);return c+(l-c)*a+(h-c)*o+(c-l-h+d)*a*o}class gg{constructor(t,e,n,i,r){C(this,"renderer");C(this,"scene");C(this,"camera");C(this,"hudScene");C(this,"hudCamera");C(this,"hudTexture");C(this,"hudQuadMat");C(this,"hudCanvasRef");C(this,"width");C(this,"height");C(this,"dpr");C(this,"target",new L(0,.14,0));C(this,"spherical",new wl(3.6,1,.05));C(this,"targetSpherical",new wl(3.6,1,.05));C(this,"minRadius",1.65);C(this,"maxRadius",6.2);C(this,"tabletopMat");C(this,"stageGroup",new un);C(this,"bagDeformer",new og);C(this,"surfaceField",new ag);C(this,"filmMaps");C(this,"frontFilmMat");C(this,"backFilmMat");C(this,"heatSealMat");C(this,"frontFilmMesh");C(this,"backFilmMesh");C(this,"sealMesh");C(this,"opacityUniform",{value:1});C(this,"unbagProgress",0);C(this,"liveBagProfile");C(this,"bagTouchActive",!1);C(this,"bagTouchPoint",new L);C(this,"bagPendingDrag",new L);C(this,"bagLaggedDrag",new L);C(this,"bagHoldTime",0);C(this,"toyRotGroup",new un);C(this,"toyScaleGroup",new un);C(this,"currentToyId","roasted-sweet-potato");C(this,"currentVariantId","classic");C(this,"currentMaterialId","slow-foam");C(this,"lastResetSignal",0);C(this,"potatoRotY",.58);C(this,"toyGeo",null);C(this,"toyTextures",null);C(this,"deformer",null);C(this,"visualController",null);C(this,"physicsController",null);C(this,"toyMesh",null);C(this,"mintGroup",null);C(this,"entranceScale",.88);C(this,"fieldSyncedFrames",0);C(this,"idleClock",0);C(this,"bubbleSeeds",[]);C(this,"bubbleGeo",new fr(1,1));C(this,"bubbleMat",new sn({color:"#EBF7FF",roughness:.06,clearcoat:1,transparent:!0,opacity:.5,depthWrite:!1}));C(this,"bubbleInst");C(this,"jellyCoreGeo",new Rn(.32,20,16));C(this,"jellyCoreMat",new sn({color:"#F8A9B2",emissive:"#FFDCE2",emissiveIntensity:.18,roughness:.16,transparent:!0,opacity:.28,depthWrite:!1}));C(this,"jellyCoreMesh");C(this,"slimeSegGeo",new Rn(1,10,8));C(this,"slimeMat",new sn({color:"#E49A42",roughness:.05,clearcoat:1,transparent:!0,opacity:.78}));C(this,"slimeInst");C(this,"sandGroup",new un);C(this,"sandMoundGeo");C(this,"sandMoundMat");C(this,"sandMoundMesh");C(this,"moundBaseX",new Float32Array(an));C(this,"moundBaseZ",new Float32Array(an));C(this,"moundBaseH",new Float32Array(an));C(this,"moundEdge",new Float32Array(an));C(this,"moundSculpt",new Float32Array(an));C(this,"moundDirty",!0);C(this,"prevCompactionRendered",-1);C(this,"sandGatherAnim",0);C(this,"maxSandPrimary");C(this,"maxSandSecondary");C(this,"sandPrimaryGeo",new po(.015,0));C(this,"sandSecondaryGeo",new yo(.0085,0));C(this,"sandGrainMat",new Zi({color:"#FFFFFF",roughness:.92,metalness:.03}));C(this,"sandPrimaryInst");C(this,"sandSecondaryInst");C(this,"sandPrimaryList",[]);C(this,"sandSecondaryList",[]);C(this,"sandPalette",[]);C(this,"lastSandEmitMs",0);C(this,"crispyGroup",new un);C(this,"shellGeo");C(this,"shellDeformer");C(this,"crackCanvas",new lg);C(this,"shellMat");C(this,"shellMesh");C(this,"shardVariantGeos");C(this,"shardMat");C(this,"chipMat");C(this,"crumbMat");C(this,"smallChipGeo");C(this,"sugarCrumbGeo");C(this,"chipInst");C(this,"crumbInst");C(this,"shardMeshes",[]);C(this,"crumbList",[]);C(this,"crustIntegrity",1);C(this,"crustShattered",!1);C(this,"cameraShake",0);C(this,"raycaster",new x0);C(this,"ndc",new Tt);C(this,"dragPlane",new Wn);C(this,"lastWorldDrag",new L);C(this,"pendingDragWorld",new L);C(this,"localHitPoint",new L);C(this,"localHitNormal",new L(0,1,0));C(this,"scratchVec",new L);C(this,"scratchVec2",new L);C(this,"scratchVec3",new L);C(this,"scratchInvMat",new se);C(this,"scratchQuat",new Ri);C(this,"scratchDummy",new Ee);C(this,"upVec",new L(0,1,0));C(this,"activeTouchMode","none");C(this,"activeTouchId",null);C(this,"orbitLastX",0);C(this,"orbitLastY",0);C(this,"pinchStartDist",0);C(this,"pinchStartRadius",3.6);C(this,"holdTime",0);C(this,"lastAudioMs",0);this.width=n,this.height=i,this.dpr=Math.min(2,r),this.hudCanvasRef=e,this.renderer=new Um({canvas:t,antialias:!0,alpha:!1,powerPreference:"high-performance"}),this.renderer.setPixelRatio(this.dpr),this.renderer.setSize(n,i,!1),this.renderer.outputColorSpace=le,this.renderer.toneMapping=Oo,this.renderer.toneMappingExposure=1,this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.type=Lo,this.renderer.autoClear=!1,this.scene=new so,this.scene.background=new Dt("#EFE5D8"),this.camera=new $e(31,n/Math.max(1,i),.1,40),this.setupPortraitCamera(),this.setupStudioLighting();const a=this.createTabletopTexture();this.tabletopMat=new Zi({map:a,color:"#FFFFFF",roughness:.96,metalness:0});const o=new ae(new fo(14,64),this.tabletopMat);o.rotation.x=-Math.PI/2,o.position.y=-.004,o.receiveShadow=!0,this.stageGroup.add(o);const c=this.createSoftContactShadowTexture(),l=new ae(new Cn(3.5,3.1),new si({map:c,transparent:!0,opacity:.44,depthWrite:!1}));l.rotation.x=-Math.PI/2,l.position.y=.002,this.stageGroup.add(l),this.filmMaps=cg(),this.liveBagProfile={...Fe["slow-foam"].bagInteractionProfile};const{frontMat:h,backMat:d,sealMat:u}=this.createBagMaterials();this.frontFilmMat=h,this.backFilmMat=d,this.heatSealMat=u,this.backFilmMesh=new ae(this.bagDeformer.backGeometry,this.backFilmMat),this.backFilmMesh.renderOrder=1,this.frontFilmMesh=new ae(this.bagDeformer.frontGeometry,this.frontFilmMat),this.frontFilmMesh.renderOrder=10,this.sealMesh=new ae(this.bagDeformer.sealEdgesGeometry,this.heatSealMat),this.sealMesh.renderOrder=11,this.stageGroup.add(this.backFilmMesh),this.stageGroup.add(this.toyRotGroup),this.stageGroup.add(this.sandGroup),this.stageGroup.add(this.frontFilmMesh),this.stageGroup.add(this.sealMesh),this.scene.add(this.stageGroup);const f=zl();this.bubbleInst=new qi(this.bubbleGeo,this.bubbleMat,Er),this.bubbleInst.count=0,this.bubbleInst.visible=!1,this.bubbleInst.frustumCulled=!1,this.bubbleInst.renderOrder=4,this.jellyCoreMesh=new ae(this.jellyCoreGeo,this.jellyCoreMat),this.jellyCoreMesh.visible=!1,this.jellyCoreMesh.renderOrder=3,this.slimeInst=new qi(this.slimeSegGeo,this.slimeMat,Wl),this.slimeInst.count=0,this.slimeInst.visible=!1,this.slimeInst.frustumCulled=!1,this.slimeInst.renderOrder=6,this.toyScaleGroup.add(this.bubbleInst,this.jellyCoreMesh,this.slimeInst),this.toyRotGroup.add(this.toyScaleGroup),this.maxSandPrimary=Math.round(280*f),this.maxSandSecondary=Math.round(420*f),this.sandMoundGeo=this.buildSandMoundGeometry(),this.sandMoundMat=new Zi({color:"#D8A86C",roughness:.96,metalness:.01,vertexColors:!0}),this.sandMoundMesh=new ae(this.sandMoundGeo,this.sandMoundMat),this.sandMoundMesh.visible=!1,this.sandMoundMesh.receiveShadow=!0,this.sandMoundMesh.renderOrder=3,this.sandPrimaryInst=new qi(this.sandPrimaryGeo,this.sandGrainMat,this.maxSandPrimary),this.sandPrimaryInst.count=0,this.sandPrimaryInst.frustumCulled=!1,this.sandPrimaryInst.renderOrder=5,this.sandSecondaryInst=new qi(this.sandSecondaryGeo,this.sandGrainMat,this.maxSandSecondary),this.sandSecondaryInst.count=0,this.sandSecondaryInst.frustumCulled=!1,this.sandSecondaryInst.renderOrder=5,this.sandGroup.add(this.sandMoundMesh,this.sandPrimaryInst,this.sandSecondaryInst),this.shellGeo=Y0(),this.shellDeformer=new Il(this.shellGeo,.015,{maxAllowedIndent:.036}),this.shellMat=new sn({map:this.crackCanvas.colorTexture,bumpMap:this.crackCanvas.bumpTexture,bumpScale:.058,roughness:.05,metalness:0,ior:1.54,reflectivity:1,clearcoat:1,clearcoatRoughness:.025,envMapIntensity:2.05,transparent:!0,opacity:.76,side:be}),this.shellMesh=new ae(this.shellGeo,this.shellMat),this.shellMesh.castShadow=!0,this.shellMesh.receiveShadow=!0,this.shellMesh.renderOrder=4,this.shardVariantGeos=hg(),this.shardMat=new sn({color:"#D87A20",emissive:"#A84208",emissiveIntensity:.16,roughness:.04,metalness:0,ior:1.54,reflectivity:1,clearcoat:1,clearcoatRoughness:.02,envMapIntensity:2.5,transparent:!0,opacity:.74,depthWrite:!1,side:be}),this.chipMat=new sn({color:"#DF8A2E",emissive:"#A84208",emissiveIntensity:.18,roughness:.05,metalness:0,ior:1.54,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:2.4,transparent:!0,opacity:.68,depthWrite:!1,side:be}),this.crumbMat=new sn({color:"#E59D44",emissive:"#B8520E",emissiveIntensity:.22,roughness:.1,metalness:0,ior:1.52,clearcoat:.95,clearcoatRoughness:.04,envMapIntensity:2.2,transparent:!0,opacity:.82,depthWrite:!1}),this.smallChipGeo=ug(),this.sugarCrumbGeo=dg(),this.chipInst=new qi(this.smallChipGeo,this.chipMat,96),this.chipInst.count=0,this.chipInst.frustumCulled=!1,this.chipInst.renderOrder=5,this.crumbInst=new qi(this.sugarCrumbGeo,this.crumbMat,140),this.crumbInst.count=0,this.crumbInst.frustumCulled=!1,this.crumbInst.renderOrder=5,this.crispyGroup.add(this.shellMesh,this.chipInst,this.crumbInst),this.toyRotGroup.add(this.crispyGroup),this.hudScene=new so,this.hudCamera=new Ya(-1,1,1,-1,0,10),this.hudTexture=new ye(e),this.hudTexture.colorSpace=le,this.hudTexture.minFilter=Ce,this.hudTexture.magFilter=Ce,this.hudQuadMat=new si({map:this.hudTexture,transparent:!0,depthTest:!1,depthWrite:!1});const g=new ae(new Cn(2,2),this.hudQuadMat);g.renderOrder=999,this.hudScene.add(g);const v=oe.getState(),m=v.materialPresets[v.currentToyId]??vn[v.currentToyId];kl([m]),Pr.map(M=>M.materialId).filter(M=>M!==m).forEach((M,x)=>{setTimeout(()=>{kl([M])},450+x*280)}),this.lastResetSignal=v.resetSignal,this.rebuildToy(v.currentToyId,v.variantByToy[v.currentToyId]??$i[v.currentToyId],v.materialPresets[v.currentToyId]??vn[v.currentToyId])}setupPortraitCamera(){const t=this.width/Math.max(1,this.height),e=t<1?Math.min(2.38,Math.max(1.05,1.12/t)):1,n=new L(.12,1.98,2.86).multiplyScalar(e);this.spherical.setFromVector3(n),this.targetSpherical.copy(this.spherical),this.maxRadius=Math.max(5.2,4.8*e),this.applyCameraFromSpherical()}applyCameraFromSpherical(){const t=new L().setFromSpherical(this.spherical).add(this.target);this.camera.position.copy(t),this.camera.lookAt(this.target)}createTabletopTexture(){const e=document.createElement("canvas");e.width=512,e.height=512;const n=e.getContext("2d");n.fillStyle="#F3EBE0",n.fillRect(0,0,512,512);for(let r=0;r<6e3;r++){const a=Math.random()*512,o=Math.random()*512;n.fillStyle=Math.random()>.5?"rgba(255,252,246,0.28)":"rgba(196,176,154,0.14)",n.fillRect(a,o,2,2)}const i=new ye(e);return i.colorSpace=le,i.wrapS=ce,i.wrapT=ce,i.repeat.set(4,4),i}createSoftContactShadowTexture(){const e=document.createElement("canvas");e.width=256,e.height=256;const n=e.getContext("2d"),i=256/2,r=256/2,a=n.createRadialGradient(i,r,18,i,r,256*.46);a.addColorStop(0,"rgba(74, 52, 36, 0.82)"),a.addColorStop(.38,"rgba(74, 52, 36, 0.44)"),a.addColorStop(.72,"rgba(74, 52, 36, 0.12)"),a.addColorStop(1,"rgba(74, 52, 36, 0.0)"),n.fillStyle=a,n.fillRect(0,0,256,256);const o=new ye(e);return o.colorSpace=le,o}setupStudioLighting(){this.scene.add(new M0("#FFFBF5",.48)),this.scene.add(new g0("#FFFDF9","#D6C2AC",.5));const t=new _o("#FFF9F0",1.48);t.position.set(-3.8,5.2,3.6),t.castShadow=!0,t.shadow.mapSize.set(1024,1024),t.shadow.radius=4,t.shadow.camera.near=1,t.shadow.camera.far=16,t.shadow.camera.left=-3,t.shadow.camera.right=3,t.shadow.camera.top=3,t.shadow.camera.bottom=-3,t.shadow.bias=-25e-5,this.scene.add(t);const e=new _o("#F8EDE0",.56);e.position.set(4.4,3,2.4),this.scene.add(e);const n=new _o("#FFFDF8",.84);n.position.set(.6,3.4,-4.5),this.scene.add(n);const i=new Qa(this.renderer),r=new so;r.background=new Dt("#14100D");const a=new si({toneMapped:!1,side:be});a.color.setRGB(2.45,2.45,2.45);const o=new ae(new Cn(1.4,5.8),a);o.position.set(-4.6,3.8,3),o.rotation.set(0,Math.PI/3.2,0);const c=new si({toneMapped:!1,side:be});c.color.setRGB(1.95,1.93,1.88);const l=new ae(new Cn(6.2,1.1),c);l.position.set(.5,5.8,-2.6),l.rotation.set(Math.PI/2.4,0,.25);const h=new si({toneMapped:!1,side:be});h.color.setRGB(1.05,1,.94);const d=new ae(new Cn(3.2,3.8),h);d.position.set(5.2,2.6,1.8),d.rotation.set(0,-Math.PI/2.6,0),r.add(o,l,d);const u=i.fromScene(r,.04);this.scene.environment=u.texture,o.geometry.dispose(),l.geometry.dispose(),d.geometry.dispose(),a.dispose(),c.dispose(),h.dispose(),i.dispose()}createBagMaterials(){const t=this.opacityUniform,e=this.filmMaps,n=new sn({color:new Dt("#0E1012"),normalMap:e.normalMap,normalScale:new Tt(.72,.72),roughnessMap:e.roughnessMap,roughness:.18,metalness:0,ior:1.48,reflectivity:.95,clearcoat:.95,clearcoatRoughness:.11,envMapIntensity:2.1,transparent:!0,opacity:1,depthWrite:!1,side:be});n.onBeforeCompile=a=>{a.uniforms.uSealMask={value:e.sealMaskMap},a.uniforms.uOpacityScale=t,a.fragmentShader=`uniform sampler2D uSealMask;
uniform float uOpacityScale;
`+a.fragmentShader,a.fragmentShader=a.fragmentShader.replace("#include <dithering_fragment>",`
        {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPosition);
          float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.75);
          float seal = texture2D(uSealMask, vNormalMapUv).r;
          float specLum = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
          float crispGlint = smoothstep(0.18, 0.94, specLum);
          vec3 grazingShift = mix(vec3(0.955, 0.962, 0.975), vec3(0.985, 0.965, 0.942), smoothstep(0.18, 0.85, fresnel));
          vec3 outRgb = mix(grazingShift, vec3(1.0), crispGlint * 0.88);
          outRgb = mix(outRgb, vec3(0.988, 0.978, 0.96), seal * 0.48);
          float filmAlpha = clamp(0.025 + fresnel * 0.32 + crispGlint * 0.46 + seal * 0.20, 0.02, 0.68);
          gl_FragColor = vec4(outRgb, filmAlpha * uOpacityScale);
        }
        #include <dithering_fragment>
        `)};const i=new sn({color:new Dt("#0E1012"),normalMap:e.normalMap,normalScale:new Tt(.55,.55),roughness:.22,metalness:0,ior:1.48,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:1.4,transparent:!0,opacity:1,depthWrite:!1,side:be});i.onBeforeCompile=a=>{a.uniforms.uOpacityScale=t,a.fragmentShader=`uniform float uOpacityScale;
`+a.fragmentShader,a.fragmentShader=a.fragmentShader.replace("#include <dithering_fragment>",`
        {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPosition);
          float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.5);
          float specLum = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
          float glint = smoothstep(0.28, 0.85, specLum);
          vec3 outRgb = mix(vec3(0.955, 0.94, 0.92), vec3(1.0), glint);
          float alpha = clamp(0.045 + fresnel * 0.14 + glint * 0.28, 0.03, 0.38);
          gl_FragColor = vec4(outRgb, alpha * uOpacityScale);
        }
        #include <dithering_fragment>
        `)};const r=new sn({color:new Dt("#F7F1E8"),normalMap:e.normalMap,normalScale:new Tt(1.25,1.25),roughnessMap:e.roughnessMap,roughness:.36,metalness:0,ior:1.48,clearcoat:.75,clearcoatRoughness:.22,envMapIntensity:1.5,transparent:!0,opacity:1,depthWrite:!1,side:be});return r.onBeforeCompile=a=>{a.uniforms.uSealMask={value:e.sealMaskMap},a.uniforms.uOpacityScale=t,a.fragmentShader=`uniform sampler2D uSealMask;
uniform float uOpacityScale;
`+a.fragmentShader,a.fragmentShader=a.fragmentShader.replace("#include <dithering_fragment>",`
        {
          float seal = texture2D(uSealMask, vNormalMapUv).r;
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPosition);
          float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.2);
          vec3 outRgb = mix(vec3(0.96, 0.945, 0.925), vec3(1.0), seal * 0.65 + fresnel * 0.3);
          float alpha = clamp(seal * 0.36 + fresnel * 0.12, 0.0, 0.56);
          gl_FragColor = vec4(outRgb, alpha * uOpacityScale);
        }
        #include <dithering_fragment>
        `)},{frontMat:n,backMat:i,sealMat:r}}buildSandMoundGeometry(){const t=new Float32Array(an*3),e=new Float32Array(an*3),n=new Float32Array(an*2),i=.22;for(let o=0;o<=rn;o++){const c=o/rn,l=c*2-1;for(let h=0;h<=rn;h++){const d=h/rn,u=d*2-1,f=o*(rn+1)+h;let g=u*Zn,v=l*$n;const m=Math.max(0,Math.abs(g)-(Zn-i)),p=Math.max(0,Math.abs(v)-($n-i)),M=Math.hypot(m,p);if(M>i){const D=i/M;g=Math.sign(g)*(Zn-i+m*D),v=Math.sign(v)*($n-i+p*D)}this.moundBaseX[f]=g,this.moundBaseZ[f]=v;const x=Math.hypot(g/Zn,v/$n),y=ht.smoothstep(1.02,.24,x);this.moundEdge[f]=y;const T=Xl(g*3.8+2.1,v*3.8-1.7),S=Xl(g*11.5-4.2,v*11.5+3.1);this.moundBaseH[f]=Math.pow(y,.72)*(.24+(T-.5)*.06)+(S-.5)*.015*y,t[f*3]=g,t[f*3+1]=wr,t[f*3+2]=v;const P=.88+(S-.5)*.22;e[f*3]=P,e[f*3+1]=P*.96,e[f*3+2]=P*.9,n[f*2]=d,n[f*2+1]=c}}const r=[];for(let o=0;o<rn;o++)for(let c=0;c<rn;c++){const l=o*(rn+1)+c,h=l+1,d=l+(rn+1),u=d+1;r.push(l,d,h,h,d,u)}const a=new Ue;return a.setAttribute("position",new re(t,3)),a.setAttribute("color",new re(e,3)),a.setAttribute("uv",new re(n,2)),a.setIndex(r),a.computeVertexNormals(),a}rebuildToy(t,e,n){this.currentToyId=t,this.currentVariantId=e,this.currentMaterialId=n,this.toyMesh&&(this.toyScaleGroup.remove(this.toyMesh),this.toyMesh=null),this.mintGroup&&(this.mintGroup.traverse(l=>{const h=l;h.geometry&&h.geometry.dispose(),h.material&&(Array.isArray(h.material)?h.material.forEach(d=>d.dispose()):h.material.dispose())}),this.toyScaleGroup.remove(this.mintGroup),this.mintGroup=null),this.toyGeo?.dispose(),this.toyTextures?.map?.dispose(),this.toyTextures?.normalMap.dispose(),this.toyTextures?.roughnessMap.dispose(),this.toyTextures?.aoMap?.dispose(),this.visualController?.dispose();const i=Ss(t,e),r=Fe[n],a=n===vn[t],o=oe.getState();if(this.scene.background=new Dt(i.palette.studioBgTop),this.tabletopMat.color.set(i.palette.studioBgTop),this.potatoRotY=t==="roasted-sweet-potato"||t==="crispy-sweet-potato"?.58:0,this.toyRotGroup.rotation.set(0,this.potatoRotY,0),this.toyGeo=q0(t,i),this.toyTextures=j0(t,i),this.deformer=new Il(this.toyGeo,.016),this.visualController=new sg(t,this.toyTextures,r,i,a),this.physicsController=new rg(o.physicsOverrides[t]),this.toyMesh=new ae(this.toyGeo,this.visualController.material),this.toyMesh.castShadow=!0,this.toyMesh.receiveShadow=!0,this.toyScaleGroup.add(this.toyMesh),t==="peach-jelly"){const l=new un,h=new ae(new Rn(1,12,10),new Zi({color:"#456E40",roughness:.62}));h.position.set(.09,.01,.03),h.rotation.set(.3,.2,-.45),h.scale.set(.14,.016,.072);const d=new ae(new Rn(1,12,10),new Zi({color:"#557F4E",roughness:.64}));d.position.set(-.08,.004,-.02),d.rotation.set(.2,-.4,.5),d.scale.set(.105,.014,.056),l.add(h,d),l.position.set(.03,.62,-.03),this.mintGroup=l,this.toyScaleGroup.add(l)}this.bubbleSeeds=[];const c=new L;for(let l=0;l<Er;l++){const h=(l+.5)/Er,d=l*2.3999632+Math.sin(l*1.7)*.45,u=Math.acos(1-2*h),f=.52+l*37%100*.0034;c.set(this.deformer.center.x+Math.sin(u)*Math.cos(d)*this.deformer.approxRadius*f,Math.max(this.deformer.floorY+.06,this.deformer.center.y+Math.cos(u)*this.deformer.approxRadius*.45*f),this.deformer.center.z+Math.sin(u)*Math.sin(d)*this.deformer.approxRadius*.65*f);const g=(l*73+19)%100/100;this.bubbleSeeds.push({anchorVertex:this.deformer.findNearestVertex(c),inwardDepth:.08+l*41%100*.0038,radius:.011+Math.pow(g,1.8)*.034,phase:l*1.17,elongation:.85+l*29%100*.004})}this.updateInternalColors(i.palette.primary,i.palette.highlight),this.resetCrispyCrust(t==="crispy-sweet-potato",i.shellTint??"#FFFFFF"),this.clearSandState(),this.bagDeformer.reset(),this.surfaceField.clear(),this.fieldSyncedFrames=0,this.entranceScale=.86,this.deformer.reset(!0),Gt.setActiveMaterialProfile(n)}updateInternalColors(t,e){this.jellyCoreMat.color.set(t),this.jellyCoreMat.emissive.set(e),this.slimeMat.color.set(t),this.slimeMat.emissive.set(e);const n=new Dt(t),i=new Dt(e),r=new Dt("#E3BE86"),a=new Dt("#A87B49");this.sandMoundMat.color.copy(n).lerp(r,.52),this.sandPalette=[n.clone().lerp(r,.36),n.clone().lerp(i,.42),i.clone().lerp(r,.46),n.clone().lerp(a,.45),r.clone().lerp(i,.38)]}clearSandState(){this.sandPrimaryList=[],this.sandSecondaryList=[],this.moundSculpt.fill(0),this.moundDirty=!0,this.prevCompactionRendered=-1,this.sandGatherAnim=0,this.sandMoundMesh.visible=!1,this.sandPrimaryInst.count=0,this.sandSecondaryInst.count=0,this.sandPrimaryInst.instanceMatrix.needsUpdate=!0,this.sandSecondaryInst.instanceMatrix.needsUpdate=!0}resetCrispyCrust(t,e){for(const i of this.shardMeshes)this.crispyGroup.remove(i.mesh);this.shardMeshes=[],this.crumbList=[],this.chipInst.count=0,this.crumbInst.count=0,this.chipInst.instanceMatrix.needsUpdate=!0,this.crumbInst.instanceMatrix.needsUpdate=!0,this.crispyGroup.visible=t,this.crustIntegrity=1,this.crustShattered=!1,this.shellMesh.visible=t,this.shellMat.color.set(e);const n=new Dt(e);this.shardMat.color.set("#D87A20").multiply(n),this.chipMat.color.set("#DF8A2E").multiply(n),this.crumbMat.color.set("#E59D44").multiply(n),this.crackCanvas.clear(),this.shellDeformer.reset(!1),t&&Gt.setCrispyAudioStage("intact")}spawnSandGrains(t,e,n){const i=Math.max(4,Math.round(n*.45)),r=Math.max(6,Math.round(n*.7)),a=(o,c,l,h)=>{for(let d=0;d<l;d++){const u=Math.random()*Math.PI*2,f=.05+Math.random()*.22,g=t.clone().add(new L(Math.cos(u)*f,.02+Math.random()*.06,Math.sin(u)*f)),v=h+Math.random()*.65,m=new L(Math.cos(u)*v+e.x*.22,.12+Math.random()*.34,Math.sin(u)*v+e.z*.22),p=.7+Math.random()*.85;o.push({pos:g,vel:m,rot:new ge(Math.random()*6,Math.random()*6,Math.random()*6),scale:new L(p,p*.78,p),color:this.sandPalette[Math.floor(Math.random()*this.sandPalette.length)]??new Dt("#D8A86C"),settled:!1})}o.length>c&&o.splice(0,o.length-c)};a(this.sandPrimaryList,this.maxSandPrimary,i,.28),a(this.sandSecondaryList,this.maxSandSecondary,r,.42)}sculptSandAtWorld(t,e){const n=ht.clamp(t.x,-Zn+.05,Zn-.05),i=ht.clamp(t.z,-$n+.05,$n-.05),r=.22,a=.44,o=e?ht.clamp(e.x,-.12,.12):0,c=e?ht.clamp(e.z,-.12,.12):0;for(let f=0;f<an;f++){const g=this.moundEdge[f];if(g<=.005)continue;const v=this.moundBaseX[f]-n,m=this.moundBaseZ[f]-i,p=v*v+m*m;if(p>a*a)continue;const M=Math.sqrt(p);if(M<r){const x=Math.exp(-p/.022049999999999997);this.moundSculpt[f]=Math.max(-.2,this.moundSculpt[f]-.045*x*g)}else{const x=(M-r)/(a-r),y=o!==0||c!==0?1+ht.clamp((v*o+m*c)*4.5,-.35,.75):1;this.moundSculpt[f]=Math.min(.16,this.moundSculpt[f]+Math.sin(x*Math.PI)*.022*y*g)}}this.moundDirty=!0;const l=Math.cos(this.potatoRotY),h=Math.sin(this.potatoRotY),d=n*l-i*h,u=n*h+i*l;this.spawnSandGrains(new L(d,Math.max(.06,t.y),u),this.upVec,12)}handleCrispyImpact(t,e,n){const i=oe.getState(),r=this.crispyGroup.worldToLocal(t.clone()),a=e.clone().transformDirection(this.scratchInvMat.copy(this.crispyGroup.matrixWorld).invert()).normalize();this.shellDeformer.applyTapImpulse(r,a,.42,i.physicsOverrides["crispy-sweet-potato"]);const o=.18+i.physicsOverrides["crispy-sweet-potato"].brittleness*.16;if(this.crustIntegrity=Math.max(0,this.crustIntegrity-o),this.crackCanvas.addCrackAtUV(n.x,n.y,.75,1-this.crustIntegrity),Gt.playCrustCrack(.75,i.bagged),Gt.triggerHaptic([12,16]),this.cameraShake=Math.min(1,this.cameraShake+.32),i.recordCrustCrack(),this.crustIntegrity<=.06){this.crustShattered=!0,this.shellMesh.visible=!1,Gt.playCrustShatter(i.bagged),Gt.setCrispyAudioStage("falling"),this.cameraShake=.9,this.deformer?.applyGlobalWobble(new L(0,1,0),2.1);const{shards:c,crumbs:l}=pg(r,.018,.36);this.appendShardsAndCrumbs(c,l),i.setCrustState("shattered",0,this.shardMeshes.length)}else{const{shards:c,crumbs:l}=fg(r,a);this.appendShardsAndCrumbs(c,l);const h=this.crustIntegrity<=.55?"lifting":"cracking";Gt.setCrispyAudioStage("cracking"),i.setCrustState(h,this.crustIntegrity,this.shardMeshes.length)}}appendShardsAndCrumbs(t,e){for(const n of t){if(this.shardMeshes.length>=42)break;const i=this.shardVariantGeos[n.variant%this.shardVariantGeos.length],r=new ae(i,this.shardMat);r.position.copy(n.position),r.rotation.copy(n.rotation),r.scale.setScalar(n.scale),r.castShadow=!0,r.renderOrder=5,r.userData={shardId:n.id},this.crispyGroup.add(r),this.shardMeshes.push({data:n,mesh:r})}this.crumbList.push(...e),this.crumbList.length>220&&(this.crumbList=this.crumbList.slice(-220))}onTouchStart(t,e,n,i,r,a){if(i>=2&&r!==void 0&&a!==void 0){this.activeTouchMode="orbit",this.pinchStartDist=Math.hypot(t-r,e-a),this.pinchStartRadius=this.targetSpherical.radius;return}const o=oe.getState();if(this.ndc.set(t/this.width*2-1,-(e/this.height)*2+1),this.raycaster.setFromCamera(this.ndc,this.camera),o.interactionMode==="orbit"){this.startOrbit(t,e,n);return}if(this.currentToyId==="crispy-sweet-potato"){if(!this.crustShattered&&this.shellMesh.visible){const c=this.raycaster.intersectObject(this.shellMesh,!1);if(c.length>0){const l=c[0],h=l.face?l.face.normal.clone().transformDirection(this.shellMesh.matrixWorld).normalize():this.upVec.clone();this.handleCrispyImpact(l.point,h,l.uv??new Tt(.5,.5)),this.triggerBagPress(l.point,h,o.bagged),this.activeTouchMode="crust",this.activeTouchId=n;return}}else if(this.shardMeshes.length>0){const c=this.raycaster.intersectObjects(this.shardMeshes.map(l=>l.mesh),!1);if(c.length>0){const l=c[0].object,h=this.shardMeshes.findIndex(d=>d.mesh===l);if(h>=0){const d=this.shardMeshes[h],{children:u,crumbs:f}=mg(d.data);this.crispyGroup.remove(d.mesh),this.shardMeshes.splice(h,1),this.appendShardsAndCrumbs(u,f),Gt.playShardCrush(d.data.tier,.78,o.bagged),Gt.triggerHaptic(10),o.recordShardCrush(),this.triggerBagPress(c[0].point,this.upVec,o.bagged);return}}}}if(this.toyMesh&&this.toyMesh.visible&&this.deformer&&this.physicsController){const c=this.raycaster.intersectObject(this.toyMesh,!1);if(c.length>0){const l=c[0],h=Fe[this.currentMaterialId],d=o.physicsOverrides[this.currentToyId],u=this.toyMesh.worldToLocal(l.point.clone()),f=l.face?l.face.normal.clone().transformDirection(this.toyMesh.matrixWorld).normalize():this.upVec.clone(),g=f.clone().transformDirection(this.scratchInvMat.copy(this.toyMesh.matrixWorld).invert()).normalize();this.localHitPoint.copy(u),this.localHitNormal.copy(g);const v=new L;this.camera.getWorldDirection(v),this.dragPlane.setFromNormalAndCoplanarPoint(v.negate(),l.point),this.lastWorldDrag.copy(l.point),this.pendingDragWorld.set(0,0,0);const m=this.deformer.applyTapImpulse(u,g,.52,d,h);this.physicsController.onPressStart(u,h),this.currentMaterialId==="kinetic-sand"&&(this.physicsController.sandCompaction=Math.min(1,this.physicsController.sandCompaction+.042),this.spawnSandGrains(u,g,12)),Gt.playSquish(h.materialId,Math.min(.48,Math.max(.24,m+.14))),this.triggerBagPress(l.point,f,o.bagged),Gt.triggerHaptic(this.currentMaterialId==="bouncy-jelly"?12:8),o.recordSquish(this.currentToyId),o.setPackagePressed(!0),o.setActivelyPlaying(!0),this.activeTouchMode="toy",this.activeTouchId=n,this.holdTime=0;return}}if(this.currentMaterialId==="kinetic-sand"&&this.sandMoundMesh.visible){const c=this.raycaster.intersectObject(this.sandMoundMesh,!1);if(c.length>0){const l=c[0];this.dragPlane.setFromNormalAndCoplanarPoint(this.upVec,l.point),this.lastWorldDrag.copy(l.point),this.sculptSandAtWorld(l.point),this.physicsController&&(this.physicsController.sandCompaction=Math.min(1,this.physicsController.sandCompaction+.018)),Gt.playSquish("kinetic-sand",.62),this.triggerBagPress(l.point,this.upVec,o.bagged),Gt.triggerHaptic(9),o.recordSquish(this.currentToyId),o.setPackagePressed(!0),o.setActivelyPlaying(!0),this.activeTouchMode="sand",this.activeTouchId=n;return}}this.startOrbit(t,e,n)}startOrbit(t,e,n){this.activeTouchMode="orbit",this.activeTouchId=n,this.orbitLastX=t,this.orbitLastY=e}triggerBagPress(t,e,n){n&&(Gt.playPlasticCrinkle(.48),this.bagTouchActive=!0,this.bagTouchPoint.copy(t),this.bagHoldTime=0,this.bagDeformer.applyTapPulse(t,.62))}onTouchMove(t,e,n,i,r,a){if(i>=2&&r!==void 0&&a!==void 0&&this.pinchStartDist>0){const o=Math.hypot(t-r,e-a),c=this.pinchStartDist/Math.max(20,o);this.targetSpherical.radius=ht.clamp(this.pinchStartRadius*c,this.minRadius,this.maxRadius);return}if(!(this.activeTouchId!==null&&n!==this.activeTouchId)){if(this.activeTouchMode==="orbit"){const o=t-this.orbitLastX,c=e-this.orbitLastY;this.orbitLastX=t,this.orbitLastY=e,this.targetSpherical.theta-=o*.0075,this.targetSpherical.phi=ht.clamp(this.targetSpherical.phi-c*.0065,.26,Math.PI/2-.14);return}if((this.activeTouchMode==="toy"||this.activeTouchMode==="sand")&&(this.ndc.set(t/this.width*2-1,-(e/this.height)*2+1),this.raycaster.setFromCamera(this.ndc,this.camera),this.raycaster.ray.intersectPlane(this.dragPlane,this.scratchVec))){const o=this.scratchVec.clone().sub(this.lastWorldDrag);if(o.length()<1.2){if(this.activeTouchMode==="toy")this.pendingDragWorld.add(o);else{this.sculptSandAtWorld(this.scratchVec,o),this.physicsController&&(this.physicsController.sandCompaction=Math.min(1,this.physicsController.sandCompaction+.006));const c=performance.now();c-this.lastAudioMs>115&&(this.lastAudioMs=c,Gt.playStretch("kinetic-sand",Math.min(1,o.length()*6.5)),oe.getState().bagged&&Gt.playPlasticRub(.55))}oe.getState().bagged&&(this.bagTouchPoint.copy(this.scratchVec),this.bagPendingDrag.add(o))}this.lastWorldDrag.copy(this.scratchVec)}}}onTouchEnd(t){if(this.activeTouchId!==null&&t!==this.activeTouchId)return;const e=this.activeTouchMode;this.activeTouchMode="none",this.activeTouchId=null,this.pinchStartDist=0,this.bagTouchActive=!1;const n=oe.getState();if((e==="toy"||e==="sand"||e==="crust")&&(n.setPackagePressed(!1),n.setActivelyPlaying(!1)),e==="toy"&&this.deformer){const i=Fe[this.currentMaterialId],r=this.deformer.applyReleaseBounce(n.physicsOverrides[this.currentToyId],i);Gt.playRelease(i.materialId,Math.max(.24,r))}}markHudDirty(){this.hudTexture.needsUpdate=!0}resize(t,e){this.width=t,this.height=e,this.camera.aspect=t/Math.max(1,e),this.camera.updateProjectionMatrix(),this.renderer.setSize(t,e,!1),this.setupPortraitCamera(),this.hudTexture.dispose(),this.hudTexture=new ye(this.hudCanvasRef),this.hudTexture.colorSpace=le,this.hudTexture.minFilter=Ce,this.hudTexture.magFilter=Ce,this.hudQuadMat.map=this.hudTexture,this.hudQuadMat.needsUpdate=!0}syncStoreState(){const t=oe.getState(),e=t.currentToyId,n=t.variantByToy[e]??$i[e],i=t.materialPresets[e]??vn[e];if(e!==this.currentToyId||n!==this.currentVariantId){this.lastResetSignal=t.resetSignal,this.rebuildToy(e,n,i);return}if(i!==this.currentMaterialId){this.currentMaterialId=i;const r=Fe[i],a=Ss(e,n);this.visualController?.applyPreset(r,a,i===vn[e],!1),Gt.setActiveMaterialProfile(i),this.deformer?.clearRetainedShape(),this.physicsController?.clearSlimeStrands(),this.physicsController&&(this.physicsController.sandCompaction=0),this.clearSandState(),this.toyMesh&&(this.toyMesh.visible=!0)}if(t.resetSignal!==this.lastResetSignal){this.lastResetSignal=t.resetSignal,this.currentMaterialId==="kinetic-sand"||this.currentMaterialId==="whipped-cream"?(this.deformer?.beginSmoothReshape(),this.physicsController?.triggerSandReshape(),this.currentMaterialId==="kinetic-sand"&&(this.sandGatherAnim=1,Gt.playSandReshape())):(this.deformer?.reset(!0),this.physicsController?.clearSlimeStrands(),this.clearSandState()),this.toyMesh&&(this.toyMesh.visible=!0);const r=Ss(e,n);this.resetCrispyCrust(e==="crispy-sweet-potato",r.shellTint??"#FFFFFF"),this.bagDeformer.reset()}}stepAndRender(t){const e=Math.min(.045,Math.max(.001,t));this.syncStoreState();const n=oe.getState(),i=Fe[this.currentMaterialId],r=n.physicsOverrides[this.currentToyId],a=n.bagged,o=Math.min(1,e*8.5);if(this.spherical.radius=ht.lerp(this.spherical.radius,this.targetSpherical.radius,o),this.spherical.theta=ht.lerp(this.spherical.theta,this.targetSpherical.theta,o),this.spherical.phi=ht.lerp(this.spherical.phi,this.targetSpherical.phi,o),this.applyCameraFromSpherical(),this.cameraShake>.003){const h=this.cameraShake*.045;this.stageGroup.position.set((Math.random()-.5)*h,(Math.random()-.5)*h*.5,(Math.random()-.5)*h),this.cameraShake*=Math.exp(-14*e)}else this.stageGroup.position.set(0,0,0),this.cameraShake=0;let c=0,l=0;if(this.deformer&&this.physicsController&&this.toyMesh&&this.visualController){const h=this.physicsController.getEffectivePhysics(r,e),u=Ke[this.currentToyId].hasCrispyShell&&!this.crustShattered?.95:1;this.entranceScale+=(u-this.entranceScale)*Math.min(1,e*10),l=this.currentMaterialId==="kinetic-sand"?this.physicsController.stepSandCompaction(e):0;const f=this.currentMaterialId==="kinetic-sand"&&l>=.94;this.toyMesh.visible=!f,f&&this.activeTouchMode==="toy"&&(this.activeTouchMode="none",this.activeTouchId=null,n.setPackagePressed(!1),n.setActivelyPlaying(!1));const g=Math.max(.01,1-l/.94),v=this.currentMaterialId==="kinetic-sand"?this.entranceScale*Math.pow(g,1.18):this.entranceScale,m=this.currentMaterialId==="kinetic-sand"?this.entranceScale*(1+Math.sin(Math.min(1,l*1.08)*Math.PI*.72)*.24)*(.45+.55*Math.pow(g,.35)):this.entranceScale;if(this.toyScaleGroup.scale.set(m,v,m),this.scratchVec2.set(0,0,0),this.activeTouchMode==="toy"){this.holdTime+=e,this.bagHoldTime=this.holdTime,this.pendingDragWorld.lengthSq()>1e-8&&(this.scratchInvMat.copy(this.toyMesh.matrixWorld).invert(),this.scratchVec2.copy(this.pendingDragWorld).transformDirection(this.scratchInvMat).multiplyScalar(this.pendingDragWorld.length()),this.localHitPoint.addScaledVector(this.scratchVec2,.34),this.pendingDragWorld.set(0,0,0));const{indentEnergy:M,stretchEnergy:x}=this.deformer.applyPressAndDrag(this.localHitPoint,this.localHitNormal,this.scratchVec2,this.holdTime,h,e,i),y=performance.now();if(this.currentMaterialId==="kinetic-sand"&&y-this.lastSandEmitMs>145&&(this.lastSandEmitMs=y,this.physicsController.sandCompaction=Math.min(1,this.physicsController.sandCompaction+.022),this.spawnSandGrains(this.localHitPoint.clone().multiply(new L(m,v,m)),this.localHitNormal,14)),x>.07&&y-this.lastAudioMs>120)Gt.playStretch(i.materialId,Math.min(1,x*2.4*i.audioProfile.stretchGain)),a&&Gt.playPlasticRub(Math.min(1,x*2.2)),this.lastAudioMs=y;else if(this.holdTime>.24&&M>.045&&y-this.lastAudioMs>240){const T=ht.clamp(.58+this.holdTime*.36,.58,.96);Gt.playSquish(i.materialId,T),a&&Gt.playPlasticCrinkle(T*.65),this.lastAudioMs=y}}const{snappedCount:p}=this.physicsController.stepSlimeStrands(e,this.activeTouchMode==="toy",this.localHitPoint,this.scratchVec2,i,a,this.potatoRotY,this.surfaceField);if(p>0&&Gt.playSlimeSnap(.76),c=this.deformer.step(e,h,this.activeTouchMode==="toy",i),this.visualController.update(e,this.deformer.currentCompression),this.stepInternalStructures(e,i),this.activeTouchMode!=="toy"&&c<.02&&this.currentMaterialId!=="kinetic-sand"){this.idleClock+=e;const M=Math.sin(this.idleClock*1.85)*.009;this.toyScaleGroup.scale.set(m*(1+M*.42),v*(1-M*.52),m*(1+M*.42))}}this.currentMaterialId==="kinetic-sand"&&this.stepKineticSand(e,l,a),this.currentToyId==="crispy-sweet-potato"&&this.stepCrispyShards(e,a),this.stepPlasticBag(e,a,i.bagInteractionProfile,c,l),this.renderer.clear(),this.renderer.render(this.scene,this.camera),this.renderer.clearDepth(),this.renderer.render(this.hudScene,this.hudCamera)}stepInternalStructures(t,e){if(!this.deformer||!this.physicsController)return;const n=e.internalProfile.structureKind,i=this.idleClock+t,r=Math.min(Er,Math.round(e.internalProfile.bubbleCount*zl())),a=(n==="crystal-bubbles"||n==="jelly-flow"||n==="slime-strands")&&r>0;if(this.bubbleInst.visible=a,a){this.bubbleMat.opacity=n==="crystal-bubbles"?.54:.32;const c=e.internalProfile.internalMobility,l=this.deformer.currentWobble,h=this.deformer.currentCompression;for(let d=0;d<r;d++){const u=this.bubbleSeeds[d];this.deformer.getLiveVertexPosition(u.anchorVertex,this.scratchVec),this.deformer.getVertexDisplacement(u.anchorVertex,this.scratchVec2);const f=.36+u.inwardDepth*.78,g=Math.sin(i*(1.2+c*1.4)+u.phase)*(.005+l*.018)*c;this.scratchDummy.position.set(ht.lerp(this.deformer.center.x,this.scratchVec.x,f)+this.scratchVec2.x*.25*c+g,Math.max(this.deformer.floorY+.06,ht.lerp(this.deformer.center.y,this.scratchVec.y,f)+this.scratchVec2.y*.2*c),ht.lerp(this.deformer.center.z,this.scratchVec.z,f)+this.scratchVec2.z*.25*c-g*.7);const v=1-h*.22,m=1/Math.sqrt(Math.max(.6,v));this.scratchDummy.scale.set(u.radius*m,u.radius*u.elongation*v,u.radius*m),this.scratchDummy.rotation.set(u.phase,u.phase*1.3,h*.4),this.scratchDummy.updateMatrix(),this.bubbleInst.setMatrixAt(d,this.scratchDummy.matrix)}this.bubbleInst.count=r,this.bubbleInst.instanceMatrix.needsUpdate=!0}if(this.jellyCoreMesh.visible=n==="jelly-flow",n==="jelly-flow"){const c=this.deformer.currentWobble,l=this.deformer.currentCompression;this.jellyCoreMesh.position.set(this.deformer.center.x+Math.sin(i*2.4)*(.01+c*.04),Math.max(this.deformer.floorY+.14,this.deformer.center.y-l*.055),this.deformer.center.z+Math.cos(i*2.1)*(.01+c*.04));const h=Math.max(.45,.72*(1-l*.28+Math.sin(i*8.5)*c*.14)),d=1.05/Math.sqrt(h);this.jellyCoreMesh.scale.set(this.deformer.approxRadius*.54*d,this.deformer.approxRadius*.32*h,this.deformer.approxRadius*.42*d)}if(!(n==="slime-strands"))this.slimeInst.visible=!1;else{let c=0;const l=this.physicsController.slimeStrands;for(let h=0;h<l.length;h++){const d=l[h];if(!d.active)continue;const u=d.anchorLocal.distanceTo(d.tipLocal);if(u<.045)continue;this.scratchVec3.subVectors(d.tipLocal,d.anchorLocal).normalize(),this.scratchQuat.setFromUnitVectors(this.upVec,this.scratchVec3);const f=Math.min(.06,u*.12)*(1-d.tension*.55),g=Math.max(.24,1-d.tension*.62);for(let v=0;v<7&&c<Wl;v++){const m=(v+.5)/7;this.scratchDummy.position.lerpVectors(d.anchorLocal,d.tipLocal,m),this.scratchDummy.position.y-=Math.sin(m*Math.PI)*f;const p=1-Math.sin(m*Math.PI)*(.68+d.tension*.18),M=Math.max(.006,.044*d.thicknessBias*p*(1-m*.35)*g);this.scratchDummy.quaternion.copy(this.scratchQuat),this.scratchDummy.scale.set(M,Math.max(M,u/7*.92),M),this.scratchDummy.updateMatrix(),this.slimeInst.setMatrixAt(c++,this.scratchDummy.matrix)}}this.slimeInst.visible=c>0,this.slimeInst.count=c,c>0&&(this.slimeInst.instanceMatrix.needsUpdate=!0)}}stepKineticSand(t,e,n){const i=this.sandGatherAnim>0;if(i){this.sandGatherAnim=Math.max(0,this.sandGatherAnim-t*2.2);for(let l=0;l<an;l++)this.moundSculpt[l]*=Math.exp(-6*t);this.moundDirty=!0}const r=e>.03;if(this.sandMoundMesh.visible=r,r&&(this.moundDirty||Math.abs(e-this.prevCompactionRendered)>.004)){this.prevCompactionRendered=e,this.moundDirty=!1;const l=this.sandMoundGeo.attributes.position,h=l.array,d=Math.pow(ht.clamp(e/.94,0,1),.78);for(let u=0;u<an;u++){const f=Math.max(wr,wr+(this.moundBaseH[u]*d+this.moundSculpt[u]*d));h[u*3+1]=f}l.needsUpdate=!0,this.sandMoundGeo.computeVertexNormals()}const a=Math.cos(this.potatoRotY),o=Math.sin(this.potatoRotY),c=(l,h,d)=>{if(l.length===0){h.count!==0&&(h.count=0,h.instanceMatrix.needsUpdate=!0);return}let u=!1;for(let f=0;f<l.length;f++){const g=l[f];if(i){u=!0,g.settled=!1;const v=Math.min(1,t*7.5);g.pos.x*=1-v,g.pos.y+=(.22-g.pos.y)*v,g.pos.z*=1-v,this.scratchDummy.position.copy(g.pos),this.scratchDummy.rotation.copy(g.rot),this.scratchDummy.scale.copy(g.scale).multiplyScalar(Math.max(.01,this.sandGatherAnim)),this.scratchDummy.updateMatrix(),h.setMatrixAt(f,this.scratchDummy.matrix),h.setColorAt(f,g.color);continue}if(!g.settled){u=!0,g.vel.y-=9.4*t,g.pos.addScaledVector(g.vel,t);const v=wr+Math.max(0,1-Math.hypot(g.pos.x,g.pos.z)/.88)*.06*(f/Math.max(1,d));if(g.pos.y<=v){g.pos.y=v,g.vel.y=0;const m=Math.exp(-11*t);g.vel.x*=m,g.vel.z*=m}if(n){let m=g.pos.x*a+g.pos.z*o,p=-g.pos.x*o+g.pos.z*a;m=ht.clamp(m,-Zn,Zn),p=ht.clamp(p,-$n,$n),g.pos.x=m*a-p*o,g.pos.z=m*o+p*a}g.pos.y<=v+.008&&g.vel.lengthSq()<5e-4&&(g.settled=!0)}this.scratchDummy.position.copy(g.pos),this.scratchDummy.rotation.copy(g.rot),this.scratchDummy.scale.copy(g.scale),this.scratchDummy.updateMatrix(),h.setMatrixAt(f,this.scratchDummy.matrix),h.setColorAt(f,g.color)}(h.count!==l.length||u)&&(h.count=l.length,h.instanceMatrix.needsUpdate=!0,h.instanceColor&&(h.instanceColor.needsUpdate=!0))};c(this.sandPrimaryList,this.sandPrimaryInst,this.maxSandPrimary),c(this.sandSecondaryList,this.sandSecondaryInst,this.maxSandSecondary),i&&this.sandGatherAnim<=.01&&(this.sandPrimaryList=[],this.sandSecondaryList=[],this.sandPrimaryInst.count=0,this.sandSecondaryInst.count=0,this.sandPrimaryInst.instanceMatrix.needsUpdate=!0,this.sandSecondaryInst.instanceMatrix.needsUpdate=!0)}stepCrispyShards(t,e){const n=oe.getState();this.shellDeformer.step(t,n.physicsOverrides["crispy-sweet-potato"],!1);const i=Math.cos(this.potatoRotY),r=Math.sin(this.potatoRotY);for(const c of this.shardMeshes){const l=c.data;if(!l.settled){if(l.velocity.y-=9.8*t,l.position.addScaledVector(l.velocity,t),l.rotation.x+=l.angularVelocity.x*t,l.rotation.y+=l.angularVelocity.y*t,l.rotation.z+=l.angularVelocity.z*t,l.position.y<=.025&&(l.position.y=.025,Math.abs(l.velocity.y)>.35?(Gt.playShardBounce(l.scale,Math.abs(l.velocity.y),e,l.id),l.velocity.y*=-.18,l.velocity.x*=.65,l.velocity.z*=.65):(l.velocity.y=0,l.velocity.multiplyScalar(Math.exp(-9*t)),l.angularVelocity.multiplyScalar(Math.exp(-10*t)),l.velocity.lengthSq()<5e-4&&(l.settled=!0))),e){let h=l.position.x*i+l.position.z*r,d=-l.position.x*r+l.position.z*i;h=ht.clamp(h,-.98,.98),d=ht.clamp(d,-.92,.92),l.position.x=h*i-d*r,l.position.z=h*r+d*i}c.mesh.position.copy(l.position),c.mesh.rotation.copy(l.rotation)}}let a=0,o=0;for(const c of this.crumbList){if(!c.settled&&(c.velocity.y-=9.8*t,c.position.addScaledVector(c.velocity,t),c.position.y<=.018&&(c.position.y=.018,c.velocity.y=0,c.velocity.multiplyScalar(Math.exp(-10*t)),c.velocity.lengthSq()<4e-4&&(c.settled=!0)),e)){let l=c.position.x*i+c.position.z*r,h=-c.position.x*r+c.position.z*i;l=ht.clamp(l,-.98,.98),h=ht.clamp(h,-.92,.92),c.position.x=l*i-h*r,c.position.z=l*r+h*i}this.scratchDummy.position.copy(c.position),this.scratchDummy.rotation.copy(c.rotation),this.scratchDummy.scale.copy(c.scale),this.scratchDummy.updateMatrix(),c.tier===2&&a<96?this.chipInst.setMatrixAt(a++,this.scratchDummy.matrix):o<140&&this.crumbInst.setMatrixAt(o++,this.scratchDummy.matrix)}this.chipInst.count=a,this.crumbInst.count=o,this.chipInst.instanceMatrix.needsUpdate=!0,this.crumbInst.instanceMatrix.needsUpdate=!0}stepPlasticBag(t,e,n,i,r){const a=e?0:1;Math.abs(a-this.unbagProgress)>.001&&(this.unbagProgress+=(a-this.unbagProgress)*Math.min(1,t*(e?6.5:4.2)),Math.abs(a-this.unbagProgress)<.003&&(this.unbagProgress=a));const o=1-Math.pow(1-this.unbagProgress,3),c=this.unbagProgress<.994;if(this.opacityUniform.value=Math.max(0,1-o),this.frontFilmMesh.visible=c,this.backFilmMesh.visible=c,this.sealMesh.visible=c,!c)return;if(this.frontFilmMesh.position.set(0,o*.44,-o*.24),this.frontFilmMesh.rotation.set(-o*.22,0,o*.04),this.backFilmMesh.position.set(0,-o*.04,-o*.14),this.sealMesh.position.set(0,o*.12,-o*.18),this.toyMesh&&(this.bagTouchActive||i>.002||this.fieldSyncedFrames<8||this.currentMaterialId==="kinetic-sand"&&r>.005)){const h=this.currentMaterialId==="kinetic-sand"&&this.sandMoundMesh.visible?this.sandMoundMesh:this.currentToyId==="crispy-sweet-potato"&&!this.crustShattered?this.shellMesh:null;this.surfaceField.updateFromMesh(this.toyMesh,h),this.fieldSyncedFrames++}this.bagTouchActive?(this.bagLaggedDrag.lerp(this.bagPendingDrag,Math.min(1,t*10)),this.bagPendingDrag.multiplyScalar(Math.exp(-15*t))):this.bagLaggedDrag.multiplyScalar(Math.exp(-9*t)),this.liveBagProfile=eg(this.liveBagProfile,n,Math.min(1,t*6.5));const l=this.currentMaterialId==="whipped-cream"&&this.deformer?this.deformer.maxLiveDisplacement*.35:0;this.bagDeformer.step(t,this.surfaceField,this.bagTouchActive&&e,this.bagTouchPoint,this.bagLaggedDrag,this.bagHoldTime,this.liveBagProfile,l)}}function vg(){const s=globalThis,t=Ge();(()=>{const y=oe.getState();Gt.setVolume(y.sfxVolume),Gt.setMuted(y.muted),Gt.setAmbienceEnabled(y.ambienceEnabled),Gt.setHapticsEnabled(y.hapticsEnabled)})();let n=null,i=null;const r=new gn(()=>{i?.render()}),{width:a,height:o,dpr:c}=r.layout;let l;s.__DOUYIN_MAIN_CANVAS__?l=s.__DOUYIN_MAIN_CANVAS__:t?(l=t.createCanvas(),l.width=Math.round(a*c),l.height=Math.round(o*c)):(l=document.getElementById("douyin-canvas")??document.createElement("canvas"),l.width=Math.round(a*c),l.height=Math.round(o*c),l.style.width=`${a}px`,l.style.height=`${o}px`,l.style.display="block",l.style.touchAction="none",l.parentElement||document.body.appendChild(l)),i=new G0(r,()=>{n?.markHudDirty()}),n=new gg(l,i.canvas,a,o,c),oe.subscribe((y,T)=>{y.muted!==T.muted&&Gt.setMuted(y.muted),y.sfxVolume!==T.sfxVolume&&Gt.setVolume(y.sfxVolume),y.hapticsEnabled!==T.hapticsEnabled&&Gt.setHapticsEnabled(y.hapticsEnabled),(y.currentToyId!==T.currentToyId||y.materialPresets!==T.materialPresets||y.variantByToy!==T.variantByToy||y.bagged!==T.bagged||y.interactionMode!==T.interactionMode||y.muted!==T.muted||y.isActivelyPlaying!==T.isActivelyPlaying||y.collection!==T.collection||y.crustPhase!==T.crustPhase)&&i?.render()});const h=new Set,d=(y,T,S,P,D,b)=>{if(Gt.resume(),P===1&&i?.handleTouchStart(y,T,S)){h.add(S);return}n?.onTouchStart(y,T,S,P,D,b)},u=(y,T,S,P,D,b)=>{if(h.has(S)){i?.handleTouchMove(y,T,S);return}n?.onTouchMove(y,T,S,P,D,b)},f=y=>{if(h.has(y)){h.delete(y),i?.handleTouchEnd(y);return}n?.onTouchEnd(y)};if(t)t.onTouchStart(y=>{const T=y.changedTouches[0]??y.touches[0];if(!T)return;const S=y.touches.length>=2?y.touches[1]:void 0;d(T.clientX,T.clientY,T.identifier,y.touches.length,S?.clientX,S?.clientY)}),t.onTouchMove(y=>{const T=y.changedTouches[0]??y.touches[0];if(!T)return;const S=y.touches.length>=2?y.touches[1]:void 0;u(T.clientX,T.clientY,T.identifier,y.touches.length,S?.clientX,S?.clientY)}),t.onTouchEnd(y=>{for(const T of y.changedTouches)f(T.identifier)}),t.onTouchCancel(y=>{for(const T of y.changedTouches)f(T.identifier)});else{let y=!1;l.addEventListener("pointerdown",S=>{y=!0;const P=l.getBoundingClientRect();d(S.clientX-P.left,S.clientY-P.top,S.pointerId,1)}),window.addEventListener("pointermove",S=>{if(!y)return;const P=l.getBoundingClientRect();u(S.clientX-P.left,S.clientY-P.top,S.pointerId,1)});const T=S=>{y&&(y=!1,f(S.pointerId))};window.addEventListener("pointerup",T),window.addEventListener("pointercancel",T),window.addEventListener("resize",()=>{const S=l.parentElement,P=Math.round(S&&S.clientWidth>0?S.clientWidth:window.innerWidth),D=Math.round(S&&S.clientHeight>0?S.clientHeight:window.innerHeight);l.style.width=`${P}px`,l.style.height=`${D}px`,i?.resize(P,D),n?.resize(P,D)})}s.__douyinGame={openPopover:y=>i?.openPopover(y),dismissSplash:()=>i?.dismissSplash(),selectToy:y=>oe.getState().selectToy(y),selectMaterial:y=>oe.getState().selectMaterialPreset(y),ready:!0};let g=!1,v=0,m=performance.now();const p=()=>{if(g){v=0;return}v=requestAnimationFrame(p);const y=performance.now(),T=Math.min(.05,Math.max(.001,(y-m)/1e3));m=y,r.tick(),i?.tick(T),n?.stepAndRender(T)},M=()=>{g=!0,v&&(cancelAnimationFrame(v),v=0),Gt.suspend()},x=()=>{if(!g){Gt.resume();return}g=!1,m=performance.now(),Gt.resume(),v||(v=requestAnimationFrame(p))};t?.onHide?.(M),t?.onShow?.(x),t?.onAudioInterruptionBegin?.(()=>Gt.suspend()),t?.onAudioInterruptionEnd?.(()=>Gt.resume()),typeof document<"u"&&!t&&document.addEventListener("visibilitychange",()=>{document.hidden?M():x()}),v=requestAnimationFrame(p)}vg()})();
