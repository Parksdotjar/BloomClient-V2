(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))r(l);new MutationObserver(l=>{for(const c of l)if(c.type==="childList")for(const d of c.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&r(d)}).observe(document,{childList:!0,subtree:!0});function i(l){const c={};return l.integrity&&(c.integrity=l.integrity),l.referrerPolicy&&(c.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?c.credentials="include":l.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function r(l){if(l.ep)return;l.ep=!0;const c=i(l);fetch(l.href,c)}})();var hd={exports:{}},ul={};/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Lv;function mE(){if(Lv)return ul;Lv=1;var o=Symbol.for("react.transitional.element"),e=Symbol.for("react.fragment");function i(r,l,c){var d=null;if(c!==void 0&&(d=""+c),l.key!==void 0&&(d=""+l.key),"key"in l){c={};for(var h in l)h!=="key"&&(c[h]=l[h])}else c=l;return l=c.ref,{$$typeof:o,type:r,key:d,ref:l!==void 0?l:null,props:c}}return ul.Fragment=e,ul.jsx=i,ul.jsxs=i,ul}var Uv;function gE(){return Uv||(Uv=1,hd.exports=mE()),hd.exports}var Y=gE(),dd={exports:{}},re={};/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Nv;function vE(){if(Nv)return re;Nv=1;var o=Symbol.for("react.transitional.element"),e=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),r=Symbol.for("react.strict_mode"),l=Symbol.for("react.profiler"),c=Symbol.for("react.consumer"),d=Symbol.for("react.context"),h=Symbol.for("react.forward_ref"),p=Symbol.for("react.suspense"),g=Symbol.for("react.memo"),v=Symbol.for("react.lazy"),m=Symbol.for("react.activity"),y=Symbol.for("react.view_transition"),M=Symbol.iterator;function b(w){return w===null||typeof w!="object"?null:(w=M&&w[M]||w["@@iterator"],typeof w=="function"?w:null)}var T={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},S=Object.assign,x={};function z(w,X,St){this.props=w,this.context=X,this.refs=x,this.updater=St||T}z.prototype.isReactComponent={},z.prototype.setState=function(w,X){if(typeof w!="object"&&typeof w!="function"&&w!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,w,X,"setState")},z.prototype.forceUpdate=function(w){this.updater.enqueueForceUpdate(this,w,"forceUpdate")};function C(){}C.prototype=z.prototype;function N(w,X,St){this.props=w,this.context=X,this.refs=x,this.updater=St||T}var I=N.prototype=new C;I.constructor=N,S(I,z.prototype),I.isPureReactComponent=!0;var G=Array.isArray;function D(){}var K={H:null,A:null,T:null,S:null},R=Object.prototype.hasOwnProperty;function U(w,X,St){var xt=St.ref;return{$$typeof:o,type:w,key:X,ref:xt!==void 0?xt:null,props:St}}function ct(w,X){return U(w.type,X,w.props)}function vt(w){return typeof w=="object"&&w!==null&&w.$$typeof===o}function et(w){var X={"=":"=0",":":"=2"};return"$"+w.replace(/[=:]/g,function(St){return X[St]})}var st=/\/+/g;function it(w,X){return typeof w=="object"&&w!==null&&w.key!=null?et(""+w.key):X.toString(36)}function Z(w){switch(w.status){case"fulfilled":return w.value;case"rejected":throw w.reason;default:switch(typeof w.status=="string"?w.then(D,D):(w.status="pending",w.then(function(X){w.status==="pending"&&(w.status="fulfilled",w.value=X)},function(X){w.status==="pending"&&(w.status="rejected",w.reason=X)})),w.status){case"fulfilled":return w.value;case"rejected":throw w.reason}}throw w}function J(w,X,St,xt,Lt){var Gt=typeof w;(Gt==="undefined"||Gt==="boolean")&&(w=null);var $t=!1;if(w===null)$t=!0;else switch(Gt){case"bigint":case"string":case"number":$t=!0;break;case"object":switch(w.$$typeof){case o:case e:$t=!0;break;case v:return $t=w._init,J($t(w._payload),X,St,xt,Lt)}}if($t)return Lt=Lt(w),$t=xt===""?"."+it(w,0):xt,G(Lt)?(St="",$t!=null&&(St=$t.replace(st,"$&/")+"/"),J(Lt,X,St,"",function(Tt){return Tt})):Lt!=null&&(vt(Lt)&&(Lt=ct(Lt,St+(Lt.key==null||w&&w.key===Lt.key?"":(""+Lt.key).replace(st,"$&/")+"/")+$t)),X.push(Lt)),1;$t=0;var bt=xt===""?".":xt+":";if(G(w))for(var V=0;V<w.length;V++)xt=w[V],Gt=bt+it(xt,V),$t+=J(xt,X,St,Gt,Lt);else if(V=b(w),typeof V=="function")for(w=V.call(w),V=0;!(xt=w.next()).done;)xt=xt.value,Gt=bt+it(xt,V++),$t+=J(xt,X,St,Gt,Lt);else if(Gt==="object"){if(typeof w.then=="function")return J(Z(w),X,St,xt,Lt);throw X=String(w),Error("Objects are not valid as a React child (found: "+(X==="[object Object]"?"object with keys {"+Object.keys(w).join(", ")+"}":X)+"). If you meant to render a collection of children, use an array instead.")}return $t}function tt(w,X,St){if(w==null)return w;var xt=[],Lt=0;return J(w,xt,"","",function(Gt){return X.call(St,Gt,Lt++)}),xt}function pt(w){if(w._status===-1){var X=w._result,St=X();St.then(function(xt){(w._status===0||w._status===-1)&&(w._status=1,w._result=xt,St.status===void 0&&(St.status="fulfilled",St.value=xt))},function(xt){(w._status===0||w._status===-1)&&(w._status=2,w._result=xt,St.status===void 0&&(St.status="rejected",St.reason=xt))}),w._status===-1&&(w._status=0,w._result=St)}if(w._status===1)return w._result.default;throw w._result}var ft=typeof reportError=="function"?reportError:function(w){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var X=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof w=="object"&&w!==null&&typeof w.message=="string"?String(w.message):String(w),error:w});if(!window.dispatchEvent(X))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",w);return}console.error(w)};function at(w){var X=K.T,St={};St.types=X!==null?X.types:null,K.T=St;try{var xt=w(),Lt=K.S;Lt!==null&&Lt(St,xt),typeof xt=="object"&&xt!==null&&typeof xt.then=="function"&&xt.then(D,ft)}catch(Gt){ft(Gt)}finally{X!==null&&St.types!==null&&(X.types=St.types),K.T=X}}function F(w){var X=K.T;if(X!==null){var St=X.types;St===null?X.types=[w]:St.indexOf(w)===-1&&St.push(w)}else at(F.bind(null,w))}var Et={map:tt,forEach:function(w,X,St){tt(w,function(){X.apply(this,arguments)},St)},count:function(w){var X=0;return tt(w,function(){X++}),X},toArray:function(w){return tt(w,function(X){return X})||[]},only:function(w){if(!vt(w))throw Error("React.Children.only expected to receive a single React element child.");return w}};return re.Activity=m,re.Children=Et,re.Component=z,re.Fragment=i,re.Profiler=l,re.PureComponent=N,re.StrictMode=r,re.Suspense=p,re.ViewTransition=y,re.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=K,re.__COMPILER_RUNTIME={__proto__:null,c:function(w){return K.H.useMemoCache(w)}},re.addTransitionType=F,re.cache=function(w){return function(){return w.apply(null,arguments)}},re.cacheSignal=function(){return null},re.cloneElement=function(w,X,St){if(w==null)throw Error("The argument must be a React element, but you passed "+w+".");var xt=S({},w.props),Lt=w.key;if(X!=null)for(Gt in X.key!==void 0&&(Lt=""+X.key),X)!R.call(X,Gt)||Gt==="key"||Gt==="__self"||Gt==="__source"||Gt==="ref"&&X.ref===void 0||(xt[Gt]=X[Gt]);var Gt=arguments.length-2;if(Gt===1)xt.children=St;else if(1<Gt){for(var $t=Array(Gt),bt=0;bt<Gt;bt++)$t[bt]=arguments[bt+2];xt.children=$t}return U(w.type,Lt,xt)},re.createContext=function(w){return w={$$typeof:d,_currentValue:w,_currentValue2:w,_threadCount:0,Provider:null,Consumer:null},w.Provider=w,w.Consumer={$$typeof:c,_context:w},w},re.createElement=function(w,X,St){var xt,Lt={},Gt=null;if(X!=null)for(xt in X.key!==void 0&&(Gt=""+X.key),X)R.call(X,xt)&&xt!=="key"&&xt!=="__self"&&xt!=="__source"&&(Lt[xt]=X[xt]);var $t=arguments.length-2;if($t===1)Lt.children=St;else if(1<$t){for(var bt=Array($t),V=0;V<$t;V++)bt[V]=arguments[V+2];Lt.children=bt}if(w&&w.defaultProps)for(xt in $t=w.defaultProps,$t)Lt[xt]===void 0&&(Lt[xt]=$t[xt]);return U(w,Gt,Lt)},re.createRef=function(){return{current:null}},re.forwardRef=function(w){return{$$typeof:h,render:w}},re.isValidElement=vt,re.lazy=function(w){return{$$typeof:v,_payload:{_status:-1,_result:w},_init:pt}},re.memo=function(w,X){return{$$typeof:g,type:w,compare:X===void 0?null:X}},re.startTransition=at,re.unstable_useCacheRefresh=function(){return K.H.useCacheRefresh()},re.use=function(w){return K.H.use(w)},re.useActionState=function(w,X,St){return K.H.useActionState(w,X,St)},re.useCallback=function(w,X){return K.H.useCallback(w,X)},re.useContext=function(w){return K.H.useContext(w)},re.useDebugValue=function(){},re.useDeferredValue=function(w,X){return K.H.useDeferredValue(w,X)},re.useEffect=function(w,X){return K.H.useEffect(w,X)},re.useEffectEvent=function(w){return K.H.useEffectEvent(w)},re.useId=function(){return K.H.useId()},re.useImperativeHandle=function(w,X,St){return K.H.useImperativeHandle(w,X,St)},re.useInsertionEffect=function(w,X){return K.H.useInsertionEffect(w,X)},re.useLayoutEffect=function(w,X){return K.H.useLayoutEffect(w,X)},re.useMemo=function(w,X){return K.H.useMemo(w,X)},re.useOptimistic=function(w,X){return K.H.useOptimistic(w,X)},re.useReducer=function(w,X,St){return K.H.useReducer(w,X,St)},re.useRef=function(w){return K.H.useRef(w)},re.useState=function(w){return K.H.useState(w)},re.useSyncExternalStore=function(w,X,St){return K.H.useSyncExternalStore(w,X,St)},re.useTransition=function(){return K.H.useTransition()},re.version="19.3.1",re}var Ov;function dp(){return Ov||(Ov=1,dd.exports=vE()),dd.exports}var Pt=dp(),pd={exports:{}},cl={},md={exports:{}},gd={};/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Pv;function _E(){return Pv||(Pv=1,(function(o){function e(Z,J){var tt=Z.length;Z.push(J);t:for(;0<tt;){var pt=tt-1>>>1,ft=Z[pt];if(0<l(ft,J))Z[pt]=J,Z[tt]=ft,tt=pt;else break t}}function i(Z){return Z.length===0?null:Z[0]}function r(Z){if(Z.length===0)return null;var J=Z[0],tt=Z.pop();if(tt!==J){Z[0]=tt;t:for(var pt=0,ft=Z.length,at=ft>>>1;pt<at;){var F=2*(pt+1)-1,Et=Z[F],w=F+1,X=Z[w];if(0>l(Et,tt))w<ft&&0>l(X,Et)?(Z[pt]=X,Z[w]=tt,pt=w):(Z[pt]=Et,Z[F]=tt,pt=F);else if(w<ft&&0>l(X,tt))Z[pt]=X,Z[w]=tt,pt=w;else break t}}return J}function l(Z,J){var tt=Z.sortIndex-J.sortIndex;return tt!==0?tt:Z.id-J.id}if(o.unstable_now=void 0,typeof performance=="object"&&typeof performance.now=="function"){var c=performance;o.unstable_now=function(){return c.now()}}else{var d=Date,h=d.now();o.unstable_now=function(){return d.now()-h}}var p=[],g=[],v=1,m=null,y=3,M=!1,b=!1,T=!1,S=!1,x=typeof setTimeout=="function"?setTimeout:null,z=typeof clearTimeout=="function"?clearTimeout:null,C=typeof setImmediate<"u"?setImmediate:null;function N(Z){for(var J=i(g);J!==null;){if(J.callback===null)r(g);else if(J.startTime<=Z)r(g),J.sortIndex=J.expirationTime,e(p,J);else break;J=i(g)}}function I(Z){if(T=!1,N(Z),!b)if(i(p)!==null)b=!0,G||(G=!0,vt());else{var J=i(g);J!==null&&it(I,J.startTime-Z)}}var G=!1,D=-1,K=5,R=-1;function U(){return S?!0:!(o.unstable_now()-R<K)}function ct(){if(S=!1,G){var Z=o.unstable_now();R=Z;var J=!0;try{t:{b=!1,T&&(T=!1,z(D),D=-1),M=!0;var tt=y;try{e:{for(N(Z),m=i(p);m!==null&&!(m.expirationTime>Z&&U());){var pt=m.callback;if(typeof pt=="function"){m.callback=null,y=m.priorityLevel;var ft=pt(m.expirationTime<=Z);if(Z=o.unstable_now(),typeof ft=="function"){m.callback=ft,N(Z),J=!0;break e}m===i(p)&&r(p),N(Z)}else r(p);m=i(p)}if(m!==null)J=!0;else{var at=i(g);at!==null&&it(I,at.startTime-Z),J=!1}}break t}finally{m=null,y=tt,M=!1}J=void 0}}finally{J?vt():G=!1}}}var vt;if(typeof C=="function")vt=function(){C(ct)};else if(typeof MessageChannel<"u"){var et=new MessageChannel,st=et.port2;et.port1.onmessage=ct,vt=function(){st.postMessage(null)}}else vt=function(){x(ct,0)};function it(Z,J){D=x(function(){Z(o.unstable_now())},J)}o.unstable_IdlePriority=5,o.unstable_ImmediatePriority=1,o.unstable_LowPriority=4,o.unstable_NormalPriority=3,o.unstable_Profiling=null,o.unstable_UserBlockingPriority=2,o.unstable_cancelCallback=function(Z){Z.callback=null},o.unstable_forceFrameRate=function(Z){0>Z||125<Z?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):K=0<Z?Math.floor(1e3/Z):5},o.unstable_getCurrentPriorityLevel=function(){return y},o.unstable_next=function(Z){switch(y){case 1:case 2:case 3:var J=3;break;default:J=y}var tt=y;y=J;try{return Z()}finally{y=tt}},o.unstable_requestPaint=function(){S=!0},o.unstable_runWithPriority=function(Z,J){switch(Z){case 1:case 2:case 3:case 4:case 5:break;default:Z=3}var tt=y;y=Z;try{return J()}finally{y=tt}},o.unstable_scheduleCallback=function(Z,J,tt){var pt=o.unstable_now();switch(typeof tt=="object"&&tt!==null?(tt=tt.delay,tt=typeof tt=="number"&&0<tt?pt+tt:pt):tt=pt,Z){case 1:var ft=-1;break;case 2:ft=250;break;case 5:ft=1073741823;break;case 4:ft=1e4;break;default:ft=5e3}return ft=tt+ft,Z={id:v++,callback:J,priorityLevel:Z,startTime:tt,expirationTime:ft,sortIndex:-1},tt>pt?(Z.sortIndex=tt,e(g,Z),i(p)===null&&Z===i(g)&&(T?(z(D),D=-1):T=!0,it(I,tt-pt))):(Z.sortIndex=ft,e(p,Z),b||M||(b=!0,G||(G=!0,vt()))),Z},o.unstable_shouldYield=U,o.unstable_wrapCallback=function(Z){var J=y;return function(){var tt=y;y=J;try{return Z.apply(this,arguments)}finally{y=tt}}}})(gd)),gd}var zv;function yE(){return zv||(zv=1,md.exports=_E()),md.exports}var vd={exports:{}},wn={};/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Iv;function xE(){if(Iv)return wn;Iv=1;var o=dp();function e(v){var m="https://react.dev/errors/"+v;if(1<arguments.length){m+="?args[]="+encodeURIComponent(arguments[1]);for(var y=2;y<arguments.length;y++)m+="&args[]="+encodeURIComponent(arguments[y])}return"Minified React error #"+v+"; visit "+m+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function i(){}var r={d:{f:i,r:function(){throw Error(e(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},l=Symbol.for("react.portal"),c=Symbol.for("react.recoverable"),d=Symbol.for("react.optimistic_key");function h(v,m,y){var M=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:l,key:M==null?null:M===d?d:""+M,children:v,containerInfo:m,implementation:y}}var p=o.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function g(v,m){if(v==="font")return"";if(typeof m=="string")return m==="use-credentials"?m:""}return wn.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=r,wn.browser=function(v){return{$$typeof:c,_reason:v}},wn.createPortal=function(v,m){var y=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!m||m.nodeType!==1&&m.nodeType!==9&&m.nodeType!==11)throw Error(e(299));return h(v,m,null,y)},wn.flushSync=function(v){var m=p.T,y=r.p;try{if(p.T=null,r.p=2,v)return v()}finally{p.T=m,r.p=y,r.d.f()}},wn.preconnect=function(v,m){typeof v=="string"&&(m?(m=m.crossOrigin,m=typeof m=="string"?m==="use-credentials"?m:"":void 0):m=null,r.d.C(v,m))},wn.prefetchDNS=function(v){typeof v=="string"&&r.d.D(v)},wn.preinit=function(v,m){if(typeof v=="string"&&m&&typeof m.as=="string"){var y=m.as,M=g(y,m.crossOrigin),b=typeof m.integrity=="string"?m.integrity:void 0,T=typeof m.fetchPriority=="string"?m.fetchPriority:void 0;y==="style"?r.d.S(v,typeof m.precedence=="string"?m.precedence:void 0,{crossOrigin:M,integrity:b,fetchPriority:T}):y==="script"&&r.d.X(v,{crossOrigin:M,integrity:b,fetchPriority:T,nonce:typeof m.nonce=="string"?m.nonce:void 0})}},wn.preinitModule=function(v,m){if(typeof v=="string")if(typeof m=="object"&&m!==null){if(m.as==null||m.as==="script"){var y=g(m.as,m.crossOrigin);r.d.M(v,{crossOrigin:y,integrity:typeof m.integrity=="string"?m.integrity:void 0,nonce:typeof m.nonce=="string"?m.nonce:void 0,fetchPriority:typeof m.fetchPriority=="string"?m.fetchPriority:void 0})}}else m==null&&r.d.M(v)},wn.preload=function(v,m){if(typeof v=="string"&&typeof m=="object"&&m!==null&&typeof m.as=="string"){var y=m.as,M=g(y,m.crossOrigin);r.d.L(v,y,{crossOrigin:M,integrity:typeof m.integrity=="string"?m.integrity:void 0,nonce:typeof m.nonce=="string"?m.nonce:void 0,type:typeof m.type=="string"?m.type:void 0,fetchPriority:typeof m.fetchPriority=="string"?m.fetchPriority:void 0,referrerPolicy:typeof m.referrerPolicy=="string"?m.referrerPolicy:void 0,imageSrcSet:typeof m.imageSrcSet=="string"?m.imageSrcSet:void 0,imageSizes:typeof m.imageSizes=="string"?m.imageSizes:void 0,media:typeof m.media=="string"?m.media:void 0})}},wn.preloadModule=function(v,m){if(typeof v=="string")if(m){var y=g(m.as,m.crossOrigin);r.d.m(v,{as:typeof m.as=="string"&&m.as!=="script"?m.as:void 0,crossOrigin:y,integrity:typeof m.integrity=="string"?m.integrity:void 0,nonce:typeof m.nonce=="string"?m.nonce:void 0,fetchPriority:typeof m.fetchPriority=="string"?m.fetchPriority:void 0})}else r.d.m(v)},wn.requestFormReset=function(v){r.d.r(v)},wn.unstable_batchedUpdates=function(v,m){return v(m)},wn.useFormState=function(v,m,y){return p.H.useFormState(v,m,y)},wn.useFormStatus=function(){return p.H.useHostTransitionStatus()},wn.version="19.3.1",wn}var Bv;function SE(){if(Bv)return vd.exports;Bv=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(e){console.error(e)}}return o(),vd.exports=xE(),vd.exports}/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Fv;function ME(){if(Fv)return cl;Fv=1;var o=yE(),e=dp(),i=SE();function r(t){var n="https://react.dev/errors/"+t;if(1<arguments.length){n+="?args[]="+encodeURIComponent(arguments[1]);for(var a=2;a<arguments.length;a++)n+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+t+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function l(t){return!(!t||t.nodeType!==1&&t.nodeType!==9&&t.nodeType!==11)}function c(t){for(var n=t,a=n;a&&!a.alternate;)n=a,(n.flags&4098)!==0&&(t=n.return),a=n.return;for(;n.return;)n=n.return;return n.tag===3?t:null}function d(t){if(t.tag===13){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function h(t){if(t.tag===31){var n=t.memoizedState;if(n===null&&(t=t.alternate,t!==null&&(n=t.memoizedState)),n!==null)return n.dehydrated}return null}function p(t){if(c(t)!==t)throw Error(r(188))}function g(t){var n=t.alternate;if(!n){if(n=c(t),n===null)throw Error(r(188));return n!==t?null:t}for(var a=t,s=n;;){var u=a.return;if(u===null)break;var f=u.alternate;if(f===null){if(s=u.return,s!==null){a=s;continue}break}if(u.child===f.child){for(f=u.child;f;){if(f===a)return p(u),t;if(f===s)return p(u),n;f=f.sibling}throw Error(r(188))}if(a.return!==s.return)a=u,s=f;else{for(var _=!1,E=u.child;E;){if(E===a){_=!0,a=u,s=f;break}if(E===s){_=!0,s=u,a=f;break}E=E.sibling}if(!_){for(E=f.child;E;){if(E===a){_=!0,a=f,s=u;break}if(E===s){_=!0,s=f,a=u;break}E=E.sibling}if(!_)throw Error(r(189))}}if(a.alternate!==s)throw Error(r(190))}if(a.tag!==3)throw Error(r(188));return a.stateNode.current===a?t:n}function v(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t;for(t=t.child;t!==null;){if(n=v(t),n!==null)return n;t=t.sibling}return null}function m(t,n,a,s,u,f){for(;t!==null;){if((t.tag===5||t.tag===27||t.tag===6)&&a(t,s,u,f)||(t.tag!==22||t.memoizedState===null)&&(n||t.tag!==5&&t.tag!==27)&&m(t.child,n,a,s,u,f))return!0;t=t.sibling}return!1}function y(t){for(t=t.return;t!==null;){if(t.tag===3||t.tag===5||t.tag===27)return t;t=t.return}return null}function M(t){var n=!1;for(t=t.return;t!==null&&(t.tag===4&&(n=!0),!(t.tag===3||t.tag===5||t.tag===27));)t=t.return;return n}function b(t){var n=[null,null],a=y(t);return a===null||T(n,t,a.child,{foundSelf:!1}),n}function T(t,n,a,s){for(;a!==null;){if(a===n)s.foundSelf=!0;else if(a.tag===5||a.tag===27||a.tag===6){if(s.foundSelf)return t[1]=a,!0;t[0]=a}else if((a.tag!==22||a.memoizedState===null)&&T(t,n,a.child,s))return!0;a=a.sibling}return!1}function S(t){switch(t.tag){case 5:case 27:case 6:return t.stateNode;case 3:return t.stateNode.containerInfo;default:throw Error(r(559))}}var x=null,z=null;function C(t,n,a){return t===a?!0:t===n?(x=t,!0):!1}function N(t,n,a){return t===a?(z=t,!1):t===n?(z!==null&&(x=t),!0):!1}function I(t){if(t===null)return null;do t=t===null?null:t.return;while(t&&t.tag!==5&&t.tag!==27&&t.tag!==3);return t||null}function G(t,n,a){for(var s=0,u=t;u;u=a(u))s++;u=0;for(var f=n;f;f=a(f))u++;for(;0<s-u;)t=a(t),s--;for(;0<u-s;)n=a(n),u--;for(;s--;){if(t===n||n!==null&&t===n.alternate)return t;t=a(t),n=a(n)}return null}var D=Object.assign,K=Symbol.for("react.element"),R=Symbol.for("react.transitional.element"),U=Symbol.for("react.portal"),ct=Symbol.for("react.fragment"),vt=Symbol.for("react.strict_mode"),et=Symbol.for("react.profiler"),st=Symbol.for("react.consumer"),it=Symbol.for("react.context"),Z=Symbol.for("react.forward_ref"),J=Symbol.for("react.suspense"),tt=Symbol.for("react.suspense_list"),pt=Symbol.for("react.memo"),ft=Symbol.for("react.lazy"),at=Symbol.for("react.activity"),F=Symbol.for("react.legacy_hidden"),Et=Symbol.for("react.memo_cache_sentinel"),w=Symbol.for("react.view_transition"),X=Symbol.for("react.recoverable"),St=Symbol.iterator;function xt(t){return t===null||typeof t!="object"?null:(t=St&&t[St]||t["@@iterator"],typeof t=="function"?t:null)}var Lt=Symbol.for("react.client.reference");function Gt(t){if(t==null)return null;if(typeof t=="function")return t.$$typeof===Lt?null:t.displayName||t.name||null;if(typeof t=="string")return t;switch(t){case ct:return"Fragment";case et:return"Profiler";case vt:return"StrictMode";case J:return"Suspense";case tt:return"SuspenseList";case at:return"Activity";case w:return"ViewTransition"}if(typeof t=="object")switch(t.$$typeof){case U:return"Portal";case it:return t.displayName||"Context";case st:return(t._context.displayName||"Context")+".Consumer";case Z:var n=t.render;return t=t.displayName,t||(t=n.displayName||n.name||"",t=t!==""?"ForwardRef("+t+")":"ForwardRef"),t;case pt:return n=t.displayName||null,n!==null?n:Gt(t.type)||"Memo";case ft:n=t._payload,t=t._init;try{return Gt(t(n))}catch{}}return null}var $t=Array.isArray,bt=e.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,V=i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Tt={pending:!1,data:null,method:null,action:null},zt=[],Kt=-1;function qt(t){return{current:t}}function se(t){0>Kt||(t.current=zt[Kt],zt[Kt]=null,Kt--)}function kt(t,n){Kt++,zt[Kt]=t.current,t.current=n}var Qt=qt(null),he=qt(null),Oe=qt(null),Ke=qt(null);function O(t,n){switch(kt(Oe,n),kt(he,t),kt(Qt,null),n.nodeType){case 9:case 11:t=(t=n.documentElement)&&(t=t.namespaceURI)?H0(t):0;break;default:if(t=n.tagName,n=n.namespaceURI)n=H0(n),t=G0(n,t);else switch(t){case"svg":t=1;break;case"math":t=2;break;default:t=0}}se(Qt),kt(Qt,t)}function A(){se(Qt),se(he),se(Oe)}function ut(t){var n=t.memoizedState;n!==null&&(zs._currentValue=n.memoizedState,kt(Ke,t)),n=Qt.current;var a=G0(n,t.type);n!==a&&(kt(he,t),kt(Qt,a))}function wt(t){he.current===t&&(se(Qt),se(he)),Ke.current===t&&(se(Ke),zs._currentValue=Tt)}var At,Ct;function jt(t){if(At===void 0)try{throw Error()}catch(a){var n=a.stack.trim().match(/\n( *(at )?)/);At=n&&n[1]||"",Ct=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+At+t+Ct}var Dt=!1;function ht(t,n){if(!t||Dt)return"";Dt=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var s={DetermineComponentFrameRoot:function(){try{if(n){var yt=function(){throw Error()};if(Object.defineProperty(yt.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(yt,[])}catch(Ot){var j=Ot}Reflect.construct(t,[],yt)}else{try{yt.call()}catch(Ot){j=Ot}yt=!1;try{var nt=Object.getOwnPropertyDescriptor(t.prototype,"props");Object.defineProperty(t.prototype,"props",{configurable:!0,set:function(){throw Error()}}),yt=!0,new t}finally{yt&&(nt!==void 0?Object.defineProperty(t.prototype,"props",nt):delete t.prototype.props)}}}else{try{throw Error()}catch(Ot){j=Ot}(yt=t())&&typeof yt.catch=="function"&&yt.catch(function(){})}}catch(Ot){if(Ot&&j&&typeof Ot.stack=="string")return[Ot.stack,j.stack]}return[null,null]}};s.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var u=Object.getOwnPropertyDescriptor(s.DetermineComponentFrameRoot,"name");u&&u.configurable&&Object.defineProperty(s.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var f=s.DetermineComponentFrameRoot(),_=f[0],E=f[1];if(_&&E){var P=_.split(`
`),q=E.split(`
`);for(u=s=0;s<P.length&&!P[s].includes("DetermineComponentFrameRoot");)s++;for(;u<q.length&&!q[u].includes("DetermineComponentFrameRoot");)u++;if(s===P.length||u===q.length)for(s=P.length-1,u=q.length-1;1<=s&&0<=u&&P[s]!==q[u];)u--;for(;1<=s&&0<=u;s--,u--)if(P[s]!==q[u]){if(s!==1||u!==1)do if(s--,u--,0>u||P[s]!==q[u]){var rt=`
`+P[s].replace(" at new "," at ");return t.displayName&&rt.includes("<anonymous>")&&(rt=rt.replace("<anonymous>",t.displayName)),rt}while(1<=s&&0<=u);break}}}finally{Dt=!1,Error.prepareStackTrace=a}return(a=t?t.displayName||t.name:"")?jt(a):""}function B(t,n){switch(t.tag){case 26:case 27:case 5:return jt(t.type);case 16:return jt("Lazy");case 13:return t.child!==n&&n!==null?jt("Suspense Fallback"):jt("Suspense");case 19:return jt("SuspenseList");case 0:case 15:return ht(t.type,!1);case 11:return ht(t.type.render,!1);case 1:return ht(t.type,!0);case 31:return jt("Activity");case 30:return jt("ViewTransition");default:return""}}function Mt(t){try{var n="",a=null;do n+=B(t,a),a=t,t=t.return;while(t);return n}catch(s){return`
Error generating stack: `+s.message+`
`+s.stack}}var Bt=Object.prototype.hasOwnProperty,Nt=o.unstable_scheduleCallback,It=o.unstable_cancelCallback,ae=o.unstable_shouldYield,ve=o.unstable_requestPaint,k=o.unstable_now,Ft=o.unstable_getCurrentPriorityLevel,dt=o.unstable_ImmediatePriority,Rt=o.unstable_UserBlockingPriority,Ut=o.unstable_NormalPriority,de=o.unstable_LowPriority,Ee=o.unstable_IdlePriority,Pe=o.log,zn=o.unstable_setDisableYieldValue,Ae=null,je=null;function Xe(t){if(typeof Pe=="function"&&zn(t),je&&typeof je.setStrictMode=="function")try{je.setStrictMode(Ae,t)}catch{}}var Dn=Math.clz32?Math.clz32:Qr,Cl=Math.log,Hc=Math.LN2;function Qr(t){return t>>>=0,t===0?32:31-(Cl(t)/Hc|0)|0}var hr=256,Qi=262144,dr=4194304;function Ji(t){var n=t&42;if(n!==0)return n;switch(t&-t){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return t&-t;case 262144:case 524288:case 1048576:case 2097152:return t&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return t&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return t}}function Jr(t,n,a){var s=t.pendingLanes;if(s===0)return 0;var u=0,f=t.suspendedLanes,_=t.pingedLanes;t=t.warmLanes;var E=s&134217727;return E!==0?(s=E&~f,s!==0?u=Ji(s):(_&=E,_!==0?u=Ji(_):a||(a=E&~t,a!==0&&(u=Ji(a))))):(E=s&~f,E!==0?u=Ji(E):_!==0?u=Ji(_):a||(a=s&~t,a!==0&&(u=Ji(a)))),u===0?0:n!==0&&n!==u&&(n&f)===0&&(f=u&-u,a=n&-n,f>=a||f===32&&(a&4194048)!==0)?n:u}function pr(t,n){return(t.pendingLanes&~(t.suspendedLanes&~t.pingedLanes)&n)===0}function L(t,n){(n&8)!==0&&(n|=n&32);var a=t.entangledLanes;if(a!==0)for(t=t.entanglements,a&=n;0<a;){var s=31-Dn(a),u=1<<s;n|=t[s],a&=~u}return n}function ot(t,n){switch(t){case 1:case 2:case 4:case 8:case 64:return n+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function gt(){var t=dr;return dr<<=1,(dr&62914560)===0&&(dr=4194304),t}function lt(t){for(var n=[],a=0;31>a;a++)n.push(t);return n}function mt(t,n){t.pendingLanes|=n,n!==268435456&&(t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0)}function Xt(t,n,a,s,u,f){var _=t.pendingLanes;t.pendingLanes=a,t.suspendedLanes=0,t.pingedLanes=0,t.warmLanes=0,t.expiredLanes&=a,t.entangledLanes&=a,t.errorRecoveryDisabledLanes&=a,t.shellSuspendCounter=0;var E=t.entanglements,P=t.expirationTimes,q=t.hiddenUpdates;for(a=_&~a;0<a;){var rt=31-Dn(a),yt=1<<rt;E[rt]=0,P[rt]=-1;var j=q[rt];if(j!==null)for(q[rt]=null,rt=0;rt<j.length;rt++){var nt=j[rt];nt!==null&&(nt.lane&=-536870913)}a&=~yt}s!==0&&Jt(t,s,0),f!==0&&u===0&&t.tag!==0&&(t.suspendedLanes|=f&~(_&~n))}function Jt(t,n,a){t.pendingLanes|=n,t.suspendedLanes&=~n;var s=31-Dn(n);t.entangledLanes|=n,t.entanglements[s]=t.entanglements[s]|1073741824|a&261930}function ne(t,n){var a=t.entangledLanes|=n;for(t=t.entanglements;a;){var s=31-Dn(a),u=1<<s;u&n|t[s]&n&&(t[s]|=n),a&=~u}}function ie(t,n){var a=n&-n;return a=(a&42)!==0?1:ce(a),(a&(t.suspendedLanes|n))!==0?0:a}function ce(t){switch(t){case 2:t=1;break;case 8:t=4;break;case 32:t=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:t=128;break;case 268435456:t=134217728;break;default:t=0}return t}function te(t){return t&=-t,2<t?8<t?(t&134217727)!==0?32:268435456:8:2}function oe(){var t=V.p;return t!==0?t:(t=window.event,t===void 0?32:bv(t.type))}function ke(t,n){var a=V.p;try{return V.p=t,n()}finally{V.p=a}}var Re=Math.random().toString(36).slice(2),Ce="__reactFiber$"+Re,We="__reactProps$"+Re,Ie="__reactContainer$"+Re,pe="__reactEvents$"+Re,yo="__reactListeners$"+Re,tn="__reactHandles$"+Re,Pi="__reactResources$"+Re,Ca="__reactMarker$"+Re,zi="__reactLoad$"+Re;function Da(t){delete t[Ce],delete t[We],delete t[yo],delete t[tn]}function Qe(t){var n;if(n=t[Ce])return n;for(var a=t.parentNode;a;){if(n=a[Ie]||a[Ce]){if(a=n.alternate,n.child!==null||a!==null&&a.child!==null)for(t=av(t);t!==null;){if(a=t[Ce])return a;t=av(t)}return n}t=a,a=t.parentNode}return null}function jn(t){if(t=t[Ce]||t[Ie]){var n=t.tag;if(n===5||n===6||n===13||n===31||n===26||n===27||n===3)return t}return null}function $i(t){var n=t.tag;if(n===5||n===26||n===27||n===6)return t.stateNode;throw Error(r(33))}function ln(t){var n=t[Pi];return n||(n=t[Pi]={hoistableStyles:new Map,hoistableScripts:new Map}),n}function en(t){t[Ca]=!0}function Dl(t){t[zi]=void 0}var xo=new Set,Ep={};function mr(t,n){$r(t,n),$r(t+"Capture",n)}function $r(t,n){for(Ep[t]=n,t=0;t<n.length;t++)xo.add(n[t])}var Nx=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),bp={},Tp={};function Ox(t){return Bt.call(Tp,t)?!0:Bt.call(bp,t)?!1:Nx.test(t)?Tp[t]=!0:(bp[t]=!0,!1)}var be=!1;function Ap(){var t=be;return be=!1,t}function Ll(t,n,a){if(Ox(n))if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":t.removeAttribute(n);return;case"boolean":var s=n.toLowerCase().slice(0,5);if(s!=="data-"&&s!=="aria-"){t.removeAttribute(n);return}}t.setAttribute(n,a)}}function Ul(t,n,a){if(a===null)t.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(n);return}t.setAttribute(n,a)}}function ta(t,n,a,s){if(s===null)t.removeAttribute(a);else{switch(typeof s){case"undefined":case"function":case"symbol":case"boolean":t.removeAttribute(a);return}t.setAttributeNS(n,a,s)}}function Qn(t){switch(typeof t){case"bigint":case"boolean":case"number":case"string":case"undefined":return t;case"object":return t;default:return""}}function Rp(t){var n=t.type;return(t=t.nodeName)&&t.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function Px(t,n,a){var s=Object.getOwnPropertyDescriptor(t.constructor.prototype,n);if(!t.hasOwnProperty(n)&&typeof s<"u"&&typeof s.get=="function"&&typeof s.set=="function"){var u=s.get,f=s.set;return Object.defineProperty(t,n,{configurable:!0,get:function(){return u.call(this)},set:function(_){a=""+_,f.call(this,_)}}),Object.defineProperty(t,n,{enumerable:s.enumerable}),{getValue:function(){return a},setValue:function(_){a=""+_},stopTracking:function(){t._valueTracker=null,delete t[n]}}}}function Gc(t){if(!t._valueTracker){var n=Rp(t)?"checked":"value";t._valueTracker=Px(t,n,""+t[n])}}function wp(t){if(!t)return!1;var n=t._valueTracker;if(!n)return!0;var a=n.getValue(),s="";return t&&(s=Rp(t)?t.checked?"true":"false":t.value),t=s,t!==a?(n.setValue(t),!0):!1}var zx=/[\n"\\]/g;function li(t){return t.replace(zx,function(n){return"\\"+n.charCodeAt(0).toString(16)+" "})}function Vc(t,n,a,s,u,f,_,E){t.name="",_!=null&&typeof _!="function"&&typeof _!="symbol"&&typeof _!="boolean"?t.type=_:t.removeAttribute("type"),n!=null?_==="number"?(n===0&&t.value===""||t.value!=n)&&(t.value=""+Qn(n)):t.value!==""+Qn(n)&&(t.value=""+Qn(n)):_!=="submit"&&_!=="reset"||t.removeAttribute("value"),n!=null?_==="number"&&t.value==n?kc(t,Qn(t.value)):kc(t,Qn(n)):a!=null?kc(t,Qn(a)):s!=null&&t.removeAttribute("value"),u==null&&f!=null&&(t.defaultChecked=!!f),u!=null&&(t.checked=u&&typeof u!="function"&&typeof u!="symbol"),E!=null&&typeof E!="function"&&typeof E!="symbol"&&typeof E!="boolean"?t.name=""+Qn(E):t.removeAttribute("name")}function Cp(t,n,a,s,u,f,_,E){if(f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"&&(t.type=f),n!=null||a!=null){if(!(f!=="submit"&&f!=="reset"||n!=null)){Gc(t);return}a=a!=null?""+Qn(a):"",n=n!=null?""+Qn(n):a,E||n===t.value||(t.value=n),t.defaultValue=n}s=s??u,s=typeof s!="function"&&typeof s!="symbol"&&!!s,t.checked=E?t.checked:!!s,t.defaultChecked=!!s,_!=null&&typeof _!="function"&&typeof _!="symbol"&&typeof _!="boolean"&&(t.name=_),Gc(t)}function kc(t,n){t.defaultValue!==""+n&&(t.defaultValue=""+n)}function ts(t,n,a,s){if(t=t.options,n){n={};for(var u=0;u<a.length;u++)n["$"+a[u]]=!0;for(a=0;a<t.length;a++)u=n.hasOwnProperty("$"+t[a].value),t[a].selected!==u&&(t[a].selected=u),u&&s&&(t[a].defaultSelected=!0)}else{for(a=""+Qn(a),n=null,u=0;u<t.length;u++){if(t[u].value===a){t[u].selected=!0,s&&(t[u].defaultSelected=!0);return}n!==null||t[u].disabled||(n=t[u])}n!==null&&(n.selected=!0)}}function Dp(t,n,a){if(n!=null&&(n=""+Qn(n),n!==t.value&&(t.value=n),a==null)){t.defaultValue!==n&&(t.defaultValue=n);return}t.defaultValue=a!=null?""+Qn(a):""}function Lp(t,n,a,s){if(n==null){if(s!=null){if(a!=null)throw Error(r(92));if($t(s)){if(1<s.length)throw Error(r(93));s=s[0]}a=s}a==null&&(a=""),n=a}a=Qn(n),t.defaultValue=a,s=t.textContent,s===a&&s!==""&&s!==null&&(t.value=s),Gc(t)}function es(t,n){if(n){var a=t.firstChild;if(a&&a===t.lastChild&&a.nodeType===3){a.nodeValue=n;return}}t.textContent=n}var Ix=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Up(t,n,a){var s=n.indexOf("--")===0;a==null||typeof a=="boolean"||a===""?s?t.setProperty(n,""):n==="float"?t.cssFloat="":t[n]="":s?t.setProperty(n,a):typeof a!="number"||a===0||Ix.has(n)?n==="float"?t.cssFloat=a:t[n]=(""+a).trim():t[n]=a+"px"}function Np(t,n,a){if(n!=null&&typeof n!="object")throw Error(r(62));if(t=t.style,a!=null){for(var s in a)!a.hasOwnProperty(s)||n!=null&&n.hasOwnProperty(s)||(s.indexOf("--")===0?t.setProperty(s,""):s==="float"?t.cssFloat="":t[s]="",be=!0);for(var u in n)s=n[u],n.hasOwnProperty(u)&&a[u]!==s&&(Up(t,u,s),be=!0)}else for(var f in n)n.hasOwnProperty(f)&&Up(t,f,n[f])}function jc(t){if(t.indexOf("-")===-1)return!1;switch(t){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var Bx=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),Fx=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function Nl(t){return Fx.test(""+t)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":t}function Ii(){}var Xc=null;function Wc(t){return t=t.target||t.srcElement||window,t.correspondingUseElement&&(t=t.correspondingUseElement),t.nodeType===3?t.parentNode:t}var ns=null,is=null;function Op(t){var n=jn(t);if(n&&(t=n.stateNode)){var a=t[We]||null;t:switch(t=n.stateNode,n.type){case"input":if(Vc(t,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),n=a.name,a.type==="radio"&&n!=null){for(a=t;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll('input[name="'+li(""+n)+'"][type="radio"]'),n=0;n<a.length;n++){var s=a[n];if(s!==t&&s.form===t.form){var u=s[We]||null;if(!u)throw Error(r(90));Vc(s,u.value,u.defaultValue,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name)}}for(n=0;n<a.length;n++)s=a[n],s.form===t.form&&wp(s)}break t;case"textarea":Dp(t,a.value,a.defaultValue);break t;case"select":n=a.value,n!=null&&ts(t,!!a.multiple,n,!1)}}}var qc=!1;function Pp(t,n,a){if(qc)return t(n,a);qc=!0;try{var s=t(n);return s}finally{if(qc=!1,(ns!==null||is!==null)&&(Nu(),ns&&(n=ns,t=is,is=ns=null,Op(n),t)))for(n=0;n<t.length;n++)Op(t[n])}}function So(t,n){var a=t.stateNode;if(a===null)return null;var s=a[We]||null;if(s===null)return null;a=s[n];t:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(s=!s.disabled)||(t=t.type,s=!(t==="button"||t==="input"||t==="select"||t==="textarea")),t=!s;break t;default:t=!1}if(t)return null;if(a&&typeof a!="function")throw Error(r(231,n,typeof a));return a}var ea=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),Yc=!1;if(ea)try{var Mo={};Object.defineProperty(Mo,"passive",{get:function(){Yc=!0}}),window.addEventListener("test",Mo,Mo),window.removeEventListener("test",Mo,Mo)}catch{Yc=!1}var La=null,Zc=null,Ol=null;function zp(){if(Ol)return Ol;var t,n=Zc,a=n.length,s,u="value"in La?La.value:La.textContent,f=u.length;for(t=0;t<a&&n[t]===u[t];t++);var _=a-t;for(s=1;s<=_&&n[a-s]===u[f-s];s++);return Ol=u.slice(t,1<s?1-s:void 0)}function Pl(t){var n=t.keyCode;return"charCode"in t?(t=t.charCode,t===0&&n===13&&(t=13)):t=n,t===10&&(t=13),32<=t||t===13?t:0}function zl(){return!0}function Ip(){return!1}function In(t){function n(a,s,u,f,_){this._reactName=a,this._targetInst=u,this.type=s,this.nativeEvent=f,this.target=_,this.currentTarget=null;for(var E in t)t.hasOwnProperty(E)&&(a=t[E],this[E]=a?a(f):f[E]);return this.isDefaultPrevented=(f.defaultPrevented!=null?f.defaultPrevented:f.returnValue===!1)?zl:Ip,this.isPropagationStopped=Ip,this}return D(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=zl)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=zl)},persist:function(){},isPersistent:zl}),n}var Ua={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(t){return t.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Il=In(Ua),Eo=D({},Ua,{view:0,detail:0}),Hx=In(Eo),Kc,Qc,bo,Bl=D({},Eo,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:$c,button:0,buttons:0,relatedTarget:function(t){return t.relatedTarget===void 0?t.fromElement===t.srcElement?t.toElement:t.fromElement:t.relatedTarget},movementX:function(t){return"movementX"in t?t.movementX:(t!==bo&&(bo&&t.type==="mousemove"?(Kc=t.screenX-bo.screenX,Qc=t.screenY-bo.screenY):Qc=Kc=0,bo=t),Kc)},movementY:function(t){return"movementY"in t?t.movementY:Qc}}),Bp=In(Bl),Gx=D({},Bl,{dataTransfer:0}),Vx=In(Gx),kx=D({},Eo,{relatedTarget:0}),Jc=In(kx),jx=D({},Ua,{animationName:0,elapsedTime:0,pseudoElement:0}),Xx=In(jx),Wx=D({},Ua,{clipboardData:function(t){return"clipboardData"in t?t.clipboardData:window.clipboardData}}),qx=In(Wx),Yx=D({},Ua,{data:0}),Fp=In(Yx),Zx={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Kx={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},Qx={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function Jx(t){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(t):(t=Qx[t])?!!n[t]:!1}function $c(){return Jx}var $x=D({},Eo,{key:function(t){if(t.key){var n=Zx[t.key]||t.key;if(n!=="Unidentified")return n}return t.type==="keypress"?(t=Pl(t),t===13?"Enter":String.fromCharCode(t)):t.type==="keydown"||t.type==="keyup"?Kx[t.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:$c,charCode:function(t){return t.type==="keypress"?Pl(t):0},keyCode:function(t){return t.type==="keydown"||t.type==="keyup"?t.keyCode:0},which:function(t){return t.type==="keypress"?Pl(t):t.type==="keydown"||t.type==="keyup"?t.keyCode:0}}),tS=In($x),eS=D({},Bl,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Hp=In(eS),nS=D({},Ua,{submitter:0}),iS=In(nS),aS=D({},Eo,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:$c}),rS=In(aS),sS=D({},Ua,{propertyName:0,elapsedTime:0,pseudoElement:0}),oS=In(sS),lS=D({},Bl,{deltaX:function(t){return"deltaX"in t?t.deltaX:"wheelDeltaX"in t?-t.wheelDeltaX:0},deltaY:function(t){return"deltaY"in t?t.deltaY:"wheelDeltaY"in t?-t.wheelDeltaY:"wheelDelta"in t?-t.wheelDelta:0},deltaZ:0,deltaMode:0}),uS=In(lS),cS=D({},Ua,{newState:0,oldState:0,source:0}),fS=In(cS),hS=[9,13,27,32],tf=ea&&"CompositionEvent"in window,To=null;ea&&"documentMode"in document&&(To=document.documentMode);var dS=ea&&"TextEvent"in window&&!To,Gp=ea&&(!tf||To&&8<To&&11>=To),Vp=" ",kp=!1;function jp(t,n){switch(t){case"keyup":return hS.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Xp(t){return t=t.detail,typeof t=="object"&&"data"in t?t.data:null}var as=!1;function pS(t,n){switch(t){case"compositionend":return Xp(n);case"keypress":return n.which!==32?null:(kp=!0,Vp);case"textInput":return t=n.data,t===Vp&&kp?null:t;default:return null}}function mS(t,n){if(as)return t==="compositionend"||!tf&&jp(t,n)?(t=zp(),Ol=Zc=La=null,as=!1,t):null;switch(t){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Gp&&n.locale!=="ko"?null:n.data;default:return null}}var gS={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function Wp(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n==="input"?!!gS[t.type]:n==="textarea"}function qp(t,n,a,s){ns?is?is.push(s):is=[s]:ns=s,n=Fu(n,"onChange"),0<n.length&&(a=new Il("onChange","change",null,a,s),t.push({event:a,listeners:n}))}var Ao=null,Ro=null;function vS(t){O0(t,0)}function Fl(t){var n=$i(t);if(wp(n))return t}function Yp(t,n){if(t==="change")return n}var Zp=!1;if(ea){var ef;if(ea){var nf="oninput"in document;if(!nf){var Kp=document.createElement("div");Kp.setAttribute("oninput","return;"),nf=typeof Kp.oninput=="function"}ef=nf}else ef=!1;Zp=ef&&(!document.documentMode||9<document.documentMode)}function Qp(){Ao&&(Ao.detachEvent("onpropertychange",Jp),Ro=Ao=null)}function Jp(t){if(t.propertyName==="value"&&Fl(Ro)){var n=[];qp(n,Ro,t,Wc(t)),Pp(vS,n)}}function _S(t,n,a){t==="focusin"?(Qp(),Ao=n,Ro=a,Ao.attachEvent("onpropertychange",Jp)):t==="focusout"&&Qp()}function yS(t){if(t==="selectionchange"||t==="keyup"||t==="keydown")return Fl(Ro)}function xS(t,n){if(t==="click")return Fl(n)}function SS(t,n){if(t==="input"||t==="change")return Fl(n)}function MS(t,n){return t===n&&(t!==0||1/t===1/n)||t!==t&&n!==n}var Jn=typeof Object.is=="function"?Object.is:MS;function wo(t,n){if(Jn(t,n))return!0;if(typeof t!="object"||t===null||typeof n!="object"||n===null)return!1;var a=Object.keys(t),s=Object.keys(n);if(a.length!==s.length)return!1;for(s=0;s<a.length;s++){var u=a[s];if(!Bt.call(n,u)||!Jn(t[u],n[u]))return!1}return!0}function af(t){if(t=t||(typeof document<"u"?document:void 0),typeof t>"u")return null;try{return t.activeElement||t.body}catch{return t.body}}function $p(t){for(;t&&t.firstChild;)t=t.firstChild;return t}function tm(t,n){var a=$p(t);t=0;for(var s;a;){if(a.nodeType===3){if(s=t+a.textContent.length,t<=n&&s>=n)return{node:a,offset:n-t};t=s}t:{for(;a;){if(a.nextSibling){a=a.nextSibling;break t}a=a.parentNode}a=void 0}a=$p(a)}}function em(t,n){return t&&n?t===n?!0:t&&t.nodeType===3?!1:n&&n.nodeType===3?em(t,n.parentNode):"contains"in t?t.contains(n):t.compareDocumentPosition?!!(t.compareDocumentPosition(n)&16):!1:!1}function nm(t){t=t!=null&&t.ownerDocument!=null&&t.ownerDocument.defaultView!=null?t.ownerDocument.defaultView:window;for(var n=af(t.document);n instanceof t.HTMLIFrameElement;){try{var a=typeof n.contentWindow.location.href=="string"}catch{a=!1}if(a)t=n.contentWindow;else break;n=af(t.document)}return n}function rf(t){var n=t&&t.nodeName&&t.nodeName.toLowerCase();return n&&(n==="input"&&(t.type==="text"||t.type==="search"||t.type==="tel"||t.type==="url"||t.type==="password")||n==="textarea"||t.contentEditable==="true")}var ES=ea&&"documentMode"in document&&11>=document.documentMode,rs=null,sf=null,Co=null,of=!1;function im(t,n,a){var s=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;of||rs==null||rs!==af(s)||(s=rs,"selectionStart"in s&&rf(s)?s={start:s.selectionStart,end:s.selectionEnd}:(s=(s.ownerDocument&&s.ownerDocument.defaultView||window).getSelection(),s={anchorNode:s.anchorNode,anchorOffset:s.anchorOffset,focusNode:s.focusNode,focusOffset:s.focusOffset}),Co&&wo(Co,s)||(Co=s,s=Fu(sf,"onSelect"),0<s.length&&(n=new Il("onSelect","select",null,n,a),t.push({event:n,listeners:s}),n.target=rs)))}function gr(t,n){var a={};return a[t.toLowerCase()]=n.toLowerCase(),a["Webkit"+t]="webkit"+n,a["Moz"+t]="moz"+n,a}var ss={animationend:gr("Animation","AnimationEnd"),animationiteration:gr("Animation","AnimationIteration"),animationstart:gr("Animation","AnimationStart"),transitionrun:gr("Transition","TransitionRun"),transitionstart:gr("Transition","TransitionStart"),transitioncancel:gr("Transition","TransitionCancel"),transitionend:gr("Transition","TransitionEnd")},lf={},am={};ea&&(am=document.createElement("div").style,"AnimationEvent"in window||(delete ss.animationend.animation,delete ss.animationiteration.animation,delete ss.animationstart.animation),"TransitionEvent"in window||delete ss.transitionend.transition);function vr(t){if(lf[t])return lf[t];if(!ss[t])return t;var n=ss[t],a;for(a in n)if(n.hasOwnProperty(a)&&a in am)return lf[t]=n[a];return t}var rm=vr("animationend"),sm=vr("animationiteration"),om=vr("animationstart"),bS=vr("transitionrun"),TS=vr("transitionstart"),AS=vr("transitioncancel"),lm=vr("transitionend"),um=new Map,uf="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");uf.push("scrollEnd");function Ei(t,n){um.set(t,n),mr(n,[t])}var RS=0;function na(t,n){if(t.name!=null&&t.name!=="auto")return t.name;if(n.autoName!==null)return n.autoName;t=Ri.identifierPrefix;var a=RS++;return t="_"+t+"t_"+a.toString(32)+"_",n.autoName=t}function cm(t){if(t==null||typeof t=="string")return t;var n=null,a=As;if(a!==null)for(var s=0;s<a.length;s++){var u=t[a[s]];if(u!=null){if(u==="none")return"none";n=n==null?u:n+(" "+u)}}return n??t.default}function ia(t,n){return t=cm(t),n=cm(n),n==null?t==="auto"?null:t:n==="auto"?null:n}var Hl=typeof reportError=="function"?reportError:function(t){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var n=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof t=="object"&&t!==null&&typeof t.message=="string"?String(t.message):String(t),error:t});if(!window.dispatchEvent(n))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",t);return}console.error(t)},ui=[],os=0,cf=0;function Gl(){for(var t=os,n=cf=os=0;n<t;){var a=ui[n];ui[n++]=null;var s=ui[n];ui[n++]=null;var u=ui[n];ui[n++]=null;var f=ui[n];if(ui[n++]=null,s!==null&&u!==null){var _=s.pending;_===null?u.next=u:(u.next=_.next,_.next=u),s.pending=u}f!==0&&fm(a,u,f)}}function Vl(t,n,a,s){ui[os++]=t,ui[os++]=n,ui[os++]=a,ui[os++]=s,cf|=s,t.lanes|=s,t=t.alternate,t!==null&&(t.lanes|=s)}function ff(t,n,a,s){return Vl(t,n,a,s),kl(t)}function _r(t,n){return Vl(t,null,null,n),kl(t)}function fm(t,n,a){t.lanes|=a;var s=t.alternate;s!==null&&(s.lanes|=a);for(var u=!1,f=t.return;f!==null;)f.childLanes|=a,s=f.alternate,s!==null&&(s.childLanes|=a),f.tag===22&&(t=f.stateNode,t===null||t._visibility&1||(u=!0)),t=f,f=f.return;return t.tag===3?(f=t.stateNode,u&&n!==null&&(u=31-Dn(a),t=f.hiddenUpdates,s=t[u],s===null?t[u]=[n]:s.push(n),n.lane=a|536870912),f):null}function kl(t){if(50<Qo)throw Qo=0,Uu=null,Error(r(185));for(var n=t.return;n!==null;)t=n,n=t.return;return t.tag===3?t.stateNode:null}var ls={};function wS(t,n,a,s){this.tag=t,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=s,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Xn(t,n,a,s){return new wS(t,n,a,s)}function hf(t){return t=t.prototype,!(!t||!t.isReactComponent)}function aa(t,n){var a=t.alternate;return a===null?(a=Xn(t.tag,n,t.key,t.mode),a.elementType=t.elementType,a.type=t.type,a.stateNode=t.stateNode,a.alternate=t,t.alternate=a):(a.pendingProps=n,a.type=t.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=t.flags&1206910976,a.childLanes=t.childLanes,a.lanes=t.lanes,a.child=t.child,a.memoizedProps=t.memoizedProps,a.memoizedState=t.memoizedState,a.updateQueue=t.updateQueue,n=t.dependencies,a.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},a.sibling=t.sibling,a.index=t.index,a.ref=t.ref,a.refCleanup=t.refCleanup,a}function hm(t,n){t.flags&=1206910978;var a=t.alternate;return a===null?(t.childLanes=0,t.lanes=n,t.child=null,t.subtreeFlags=0,t.memoizedProps=null,t.memoizedState=null,t.updateQueue=null,t.dependencies=null,t.stateNode=null):(t.childLanes=a.childLanes,t.lanes=a.lanes,t.child=a.child,t.subtreeFlags=0,t.deletions=null,t.memoizedProps=a.memoizedProps,t.memoizedState=a.memoizedState,t.updateQueue=a.updateQueue,t.type=a.type,n=a.dependencies,t.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext}),t}function jl(t,n,a,s,u,f){var _=0;if(s=t,typeof s=="function")hf(s)&&(_=1);else if(typeof s=="string")_=nE(t,a,Qt.current)?26:t==="html"||t==="head"||t==="body"?27:5;else t:switch(s){case at:return t=Xn(31,a,n,u),t.elementType=at,t.lanes=f,t;case ct:return yr(a.children,u,f,n);case vt:_=8,u|=24;break;case et:return t=Xn(12,a,n,u|2),t.elementType=et,t.lanes=f,t;case J:return t=Xn(13,a,n,u),t.elementType=J,t.lanes=f,t;case tt:return t=Xn(19,a,n,u),t.elementType=tt,t.lanes=f,t;case F:case w:return t=u|32,t=Xn(30,a,n,t),t.elementType=w,t.lanes=f,t.stateNode={autoName:null,paired:null,clones:null,ref:null},t;default:if(typeof s=="object"&&s!==null)switch(s.$$typeof){case it:_=10;break t;case st:_=9;break t;case Z:_=11;break t;case pt:_=14;break t;case ft:_=16,s=null;break t}_=29,a=Error(r(130,t===null?"null":typeof t,"")),s=null}return n=Xn(_,a,n,u),n.elementType=t,n.type=s,n.lanes=f,n}function yr(t,n,a,s){return t=Xn(7,t,s,n),t.lanes=a,t}function df(t,n,a){return t=Xn(6,t,null,n),t.lanes=a,t}function dm(t){var n=Xn(18,null,null,0);return n.stateNode=t,n}function pf(t,n,a){return n=Xn(4,t.children!==null?t.children:[],t.key,n),n.lanes=a,n.stateNode={containerInfo:t.containerInfo,pendingChildren:null,implementation:t.implementation},n}var pm=new WeakMap;function ci(t,n){if(typeof t=="object"&&t!==null){var a=pm.get(t);return a!==void 0?a:(n={value:t,source:n,stack:Mt(n)},pm.set(t,n),n)}return{value:t,source:n,stack:Mt(n)}}var us=[],cs=0,Xl=null,Do=0,fi=[],hi=0,Na=null,Bi=1,Fi="";function ra(t,n){us[cs++]=Do,us[cs++]=Xl,Xl=t,Do=n}function mm(t,n,a){fi[hi++]=Bi,fi[hi++]=Fi,fi[hi++]=Na,Na=t;var s=Bi;t=Fi;var u=32-Dn(s)-1;s&=~(1<<u),a+=1;var f=32-Dn(n)+u;if(30<f){var _=u-u%5;f=(s&(1<<_)-1).toString(32),s>>=_,u-=_,Bi=1<<32-Dn(n)+u|a<<u|s,Fi=f+t}else Bi=1<<f|a<<u|s,Fi=t}function Wl(t){t.return!==null&&(ra(t,1),mm(t,1,0))}function mf(t){for(;t===Xl;)Xl=us[--cs],us[cs]=null,Do=us[--cs],us[cs]=null;for(;t===Na;)Na=fi[--hi],fi[hi]=null,Fi=fi[--hi],fi[hi]=null,Bi=fi[--hi],fi[hi]=null}function gm(t,n){fi[hi++]=Bi,fi[hi++]=Fi,fi[hi++]=Na,Bi=n.id,Fi=n.overflow,Na=t}var yn=null,He=null,me=!1,Oa=null,di=!1,gf=Error(r(519));function Pa(t){var n=Error(r(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw Lo(ci(n,t)),gf}function vm(t){var n=t.stateNode,a=t.type,s=t.memoizedProps;switch(n[Ce]=t,n[We]=s,a){case"dialog":ye("cancel",n),ye("close",n);break;case"iframe":case"object":case"embed":ye("load",n);break;case"video":case"audio":for(a=0;a<$o.length;a++)ye($o[a],n);break;case"source":ye("error",n);break;case"img":case"image":case"link":ye("error",n),ye("load",n);break;case"details":ye("toggle",n);break;case"input":ye("invalid",n),Cp(n,s.value,s.defaultValue,s.checked,s.defaultChecked,s.type,s.name,!0);break;case"select":ye("invalid",n);break;case"textarea":ye("invalid",n),Lp(n,s.value,s.defaultValue,s.children)}a=s.children,typeof a!="string"&&typeof a!="number"&&typeof a!="bigint"||n.textContent===""+a||s.suppressHydrationWarning===!0||B0(n.textContent,a)?(s.popover!=null&&(ye("beforetoggle",n),ye("toggle",n)),s.onScroll!=null&&ye("scroll",n),s.onScrollEnd!=null&&ye("scrollend",n),s.onClick!=null&&(n.onclick=Ii),n=!0):n=!1,n||Pa(t,!0)}function ql(t){for(yn=t.return;yn;)switch(yn.tag){case 5:case 31:case 13:di=!1;return;case 27:case 3:di=!0;return;default:yn=yn.return}}function fs(t){if(t!==yn)return!1;if(!me)return ql(t),me=!0,!1;var n=t.tag,a;if((a=n!==3&&n!==27)&&((a=n===5)&&(a=t.type,a=!(a!=="form"&&a!=="button")||Wh(t.type,t.memoizedProps)),a=!a),a&&He&&Pa(t),ql(t),n===13){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(r(317));He=iv(t)}else if(n===31){if(t=t.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(r(317));He=iv(t)}else n===27?(n=He,Qa(t.type)?(t=ed,ed=null,He=t):He=n):He=yn?mi(t.stateNode.nextSibling):null;return!0}function xr(){He=yn=null,me=!1}function vf(){var t=Oa;return t!==null&&(Yn===null?Yn=t:Yn.push.apply(Yn,t),Oa=null),t}function Lo(t){Oa===null?Oa=[t]:Oa.push(t)}var _f=qt(null),Sr=null,sa=null;function za(t,n,a){kt(_f,n._currentValue),n._currentValue=a}function oa(t){t._currentValue=_f.current,se(_f)}function Yl(t,n,a){for(;t!==null;){var s=t.alternate;if((t.childLanes&n)!==n?(t.childLanes|=n,s!==null&&(s.childLanes|=n)):s!==null&&(s.childLanes&n)!==n&&(s.childLanes|=n),t===a)break;t=t.return}}function yf(t,n,a,s){var u=t.child;for(u!==null&&(u.return=t);u!==null;){var f=u.dependencies;if(f!==null){var _=u.child;f=f.firstContext;t:for(;f!==null;){var E=f;f=u;for(var P=0;P<n.length;P++)if(E.context===n[P]){f.lanes|=a,E=f.alternate,E!==null&&(E.lanes|=a),Yl(f.return,a,t),s||(_=null);break t}f=E.next}}else if(u.tag===18){if(_=u.return,_===null)throw Error(r(341));_.lanes|=a,f=_.alternate,f!==null&&(f.lanes|=a),Yl(_,a,t),_=null}else u.tag===13&&u.memoizedState!==null&&u.memoizedState.dehydrated===null?(u.lanes|=a,_=u.alternate,_!==null&&(_.lanes|=a),Yl(u.return,a,t),_=u.child,_=_!==null?_.sibling:null):_=u.child;if(_!==null)_.return=u;else for(_=u;_!==null;){if(_===t){_=null;break}if(u=_.sibling,u!==null){u.return=_.return,_=u;break}_=_.return}u=_}}function Mr(t,n,a,s){t=null;for(var u=n,f=!1;u!==null;){if(!f){if((u.flags&524288)!==0)f=!0;else if((u.flags&262144)!==0)break}if(u.tag===10){var _=u.alternate;if(_===null)throw Error(r(387));if(_=_.memoizedProps,_!==null){var E=u.type;Jn(u.pendingProps.value,_.value)||(t!==null?t.push(E):t=[E])}}else if(u===Ke.current){if(_=u.alternate,_===null)throw Error(r(387));_.memoizedState.memoizedState!==u.memoizedState.memoizedState&&(t!==null?t.push(zs):t=[zs])}u=u.return}return t!==null&&yf(n,t,a,s),n.flags|=262144,t!==null}function Zl(t){for(t=t.firstContext;t!==null;){if(!Jn(t.context._currentValue,t.memoizedValue))return!0;t=t.next}return!1}function Er(t){Sr=t,sa=null,t=t.dependencies,t!==null&&(t.firstContext=null)}function En(t){return _m(Sr,t)}function Kl(t,n){return Sr===null&&Er(t),_m(t,n)}function _m(t,n){var a=n._currentValue;if(n={context:n,memoizedValue:a,next:null},sa===null){if(t===null)throw Error(r(308));sa=n,t.dependencies={lanes:0,firstContext:n},t.flags|=524288}else sa=sa.next=n;return a}var CS=typeof AbortController<"u"?AbortController:function(){var t=[],n=this.signal={aborted:!1,addEventListener:function(a,s){t.push(s)}};this.abort=function(){n.aborted=!0,t.forEach(function(a){return a()})}},DS=o.unstable_scheduleCallback,LS=o.unstable_NormalPriority,un={$$typeof:it,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function xf(){return{controller:new CS,data:new Map,refCount:0}}function Uo(t){t.refCount--,t.refCount===0&&DS(LS,function(){t.controller.abort()})}function ym(t,n){if((t.pendingLanes&4194048)!==0){var a=t.transitionTypes;for(a===null&&(a=t.transitionTypes=[]),t=0;t<n.length;t++){var s=n[t];a.indexOf(s)===-1&&a.push(s)}}}var No=null;function US(t){var n=t.transitionTypes;return t.transitionTypes=null,n}var Oo=null,Sf=0,br=0,hs=null;function NS(t,n){if(Oo===null){var a=Oo=[];Sf=0,br=Ih(),hs={status:"pending",value:void 0,then:function(s){a.push(s)}}}return Sf++,n.then(xm,xm),n}function xm(){if(--Sf===0&&(No=null,Oo!==null)){hs!==null&&(hs.status="fulfilled");var t=Oo;Oo=null,br=0,hs=null;for(var n=0;n<t.length;n++)(0,t[n])()}}function OS(t,n){var a=[],s={status:"pending",value:null,reason:null,then:function(u){a.push(u)}};return t.then(function(){s.status="fulfilled",s.value=n;for(var u=0;u<a.length;u++)(0,a[u])(n)},function(u){for(s.status="rejected",s.reason=u,u=0;u<a.length;u++)(0,a[u])(void 0)}),s}var Sm=bt.S;bt.S=function(t,n){if(d0=k(),typeof n=="object"&&n!==null&&typeof n.then=="function"&&NS(t,n),No!==null)for(var a=Ds;a!==null;)ym(a,No),a=a.next;if(a=t.types,a!==null){for(var s=Ds;s!==null;)ym(s,a),s=s.next;if(br!==0){s=No,s===null&&(s=No=[]);for(var u=0;u<a.length;u++){var f=a[u];s.indexOf(f)===-1&&s.push(f)}}}Sm!==null&&Sm(t,n)};var Tr=qt(null);function Mf(){var t=Tr.current;return t!==null?t:Be.pooledCache}function Ql(t,n){n===null?kt(Tr,Tr.current):kt(Tr,n.pool)}function Mm(){var t=Mf();return t===null?null:{parent:un._currentValue,pool:t}}var ds=Error(r(460)),Ef=Error(r(474)),Jl=Error(r(542)),$l={then:function(){}};function Em(t){return t=t.status,t==="fulfilled"||t==="rejected"}function bm(t,n,a){switch(a=t[a],a===void 0?t.push(n):a!==n&&(n.then(Ii,Ii),n=a),n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Am(t),t===void 0&&!("reason"in n)?Error(r(600)):t;default:if(typeof n.status=="string")n.then(Ii,Ii);else{if(t=Be,t!==null&&100<t.shellSuspendCounter)throw Error(r(482));t=n,t.status="pending",t.then(function(s){if(n.status==="pending"){var u=n;u.status="fulfilled",u.value=s}},function(s){if(n.status==="pending"){var u=n;u.status="rejected",u.reason=s}})}switch(n.status){case"fulfilled":return n.value;case"rejected":throw t=n.reason,Am(t),t}throw Rr=n,ds}}function Ar(t){try{var n=t._init;return n(t._payload)}catch(a){throw a!==null&&typeof a=="object"&&typeof a.then=="function"?(Rr=a,ds):a}}var Rr=null;function Tm(){if(Rr===null)throw Error(r(459));var t=Rr;return Rr=null,t}function Am(t){if(t===ds||t===Jl)throw Error(r(483))}var ps=null,Po=0;function tu(t){var n=Po;return Po+=1,ps===null&&(ps=[]),bm(ps,t,n)}function Ia(t,n){n=n.props.ref,t.ref=n!==void 0?n:null}function eu(t,n){throw n.$$typeof===K?Error(r(525)):(t=Object.prototype.toString.call(n),Error(r(31,t==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":t)))}function Rm(t){function n(W,H){if(t){var $=W.deletions;$===null?(W.deletions=[H],W.flags|=16):$.push(H)}}function a(W,H){if(!t)return null;for(;H!==null;)n(W,H),H=H.sibling;return null}function s(W){for(var H=new Map;W!==null;)W.key===null?H.set(W.index,W):H.set(W.key,W),W=W.sibling;return H}function u(W,H){return W=aa(W,H),W.index=0,W.sibling=null,W}function f(W,H,$){return W.index=$,t?($=W.alternate,$!==null?($=$.index,$<H?(W.flags|=2,H):$):(W.flags|=134217730,H)):(W.flags|=1048576,H)}function _(W){return t&&W.alternate===null&&(W.flags|=134217730),W}function E(W,H,$,_t){return H===null||H.tag!==6?(H=df($,W.mode,_t),H.return=W,H):(H=u(H,$),H.return=W,H)}function P(W,H,$,_t){var Vt=$.type;return Vt===ct?(W=rt(W,H,$.props.children,_t,$.key),Ia(W,$),W):H!==null&&(H.elementType===Vt||typeof Vt=="object"&&Vt!==null&&Vt.$$typeof===ft&&Ar(Vt)===H.type)?(H=u(H,$.props),Ia(H,$),H.return=W,H):(H=jl($.type,$.key,$.props,null,W.mode,_t),Ia(H,$),H.return=W,H)}function q(W,H,$,_t){return H===null||H.tag!==4||H.stateNode.containerInfo!==$.containerInfo||H.stateNode.implementation!==$.implementation?(H=pf($,W.mode,_t),H.return=W,H):(H=u(H,$.children||[]),H.return=W,H)}function rt(W,H,$,_t,Vt){return H===null||H.tag!==7?(H=yr($,W.mode,_t,Vt),H.return=W,H):(H=u(H,$),H.return=W,H)}function yt(W,H,$){if(typeof H=="string"&&H!==""||typeof H=="number"||typeof H=="bigint")return H=df(""+H,W.mode,$),H.return=W,H;if(typeof H=="object"&&H!==null){switch(H.$$typeof){case R:return $=jl(H.type,H.key,H.props,null,W.mode,$),Ia($,H),$.return=W,$;case U:return H=pf(H,W.mode,$),H.return=W,H;case ft:return H=Ar(H),yt(W,H,$)}if($t(H)||xt(H))return H=yr(H,W.mode,$,null),H.return=W,H;if(typeof H.then=="function")return yt(W,tu(H),$);if(H.$$typeof===it)return yt(W,Kl(W,H),$);eu(W,H)}return null}function j(W,H,$,_t){var Vt=H!==null?H.key:null;if(typeof $=="string"&&$!==""||typeof $=="number"||typeof $=="bigint")return Vt!==null?null:E(W,H,""+$,_t);if(typeof $=="object"&&$!==null){switch($.$$typeof){case R:return $.key===Vt?P(W,H,$,_t):null;case U:return $.key===Vt?q(W,H,$,_t):null;case ft:return $=Ar($),j(W,H,$,_t)}if($t($)||xt($))return Vt!==null?null:rt(W,H,$,_t,null);if(typeof $.then=="function")return j(W,H,tu($),_t);if($.$$typeof===it)return j(W,H,Kl(W,$),_t);eu(W,$)}return null}function nt(W,H,$,_t,Vt){if(typeof _t=="string"&&_t!==""||typeof _t=="number"||typeof _t=="bigint")return W=W.get($)||null,E(H,W,""+_t,Vt);if(typeof _t=="object"&&_t!==null){switch(_t.$$typeof){case R:return W=W.get(_t.key===null?$:_t.key)||null,P(H,W,_t,Vt);case U:return W=W.get(_t.key===null?$:_t.key)||null,q(H,W,_t,Vt);case ft:return _t=Ar(_t),nt(W,H,$,_t,Vt)}if($t(_t)||xt(_t))return W=W.get($)||null,rt(H,W,_t,Vt,null);if(typeof _t.then=="function")return nt(W,H,$,tu(_t),Vt);if(_t.$$typeof===it)return nt(W,H,$,Kl(H,_t),Vt);eu(H,_t)}return null}function Ot(W,H,$,_t){for(var Vt=null,Se=null,Zt=H,ee=H=0,hn=null;Zt!==null&&ee<$.length;ee++){Zt.index>ee?(hn=Zt,Zt=null):hn=Zt.sibling;var Me=j(W,Zt,$[ee],_t);if(Me===null){Zt===null&&(Zt=hn);break}t&&Zt&&Me.alternate===null&&n(W,Zt),H=f(Me,H,ee),Se===null?Vt=Me:Se.sibling=Me,Se=Me,Zt=hn}if(ee===$.length)return a(W,Zt),me&&ra(W,ee),Vt;if(Zt===null){for(;ee<$.length;ee++)Zt=yt(W,$[ee],_t),Zt!==null&&(H=f(Zt,H,ee),Se===null?Vt=Zt:Se.sibling=Zt,Se=Zt);return me&&ra(W,ee),Vt}for(Zt=s(Zt);ee<$.length;ee++)hn=nt(Zt,W,ee,$[ee],_t),hn!==null&&(t&&(Me=hn.alternate,Me!==null&&Zt.delete(Me.key===null?ee:Me.key)),H=f(hn,H,ee),Se===null?Vt=hn:Se.sibling=hn,Se=hn);return t&&Zt.forEach(function(nr){return n(W,nr)}),me&&ra(W,ee),Vt}function Wt(W,H,$,_t){if($==null)throw Error(r(151));for(var Vt=null,Se=null,Zt=H,ee=H=0,hn=null,Me=$.next();Zt!==null&&!Me.done;ee++,Me=$.next()){Zt.index>ee?(hn=Zt,Zt=null):hn=Zt.sibling;var nr=j(W,Zt,Me.value,_t);if(nr===null){Zt===null&&(Zt=hn);break}t&&Zt&&nr.alternate===null&&n(W,Zt),H=f(nr,H,ee),Se===null?Vt=nr:Se.sibling=nr,Se=nr,Zt=hn}if(Me.done)return a(W,Zt),me&&ra(W,ee),Vt;if(Zt===null){for(;!Me.done;ee++,Me=$.next())Me=yt(W,Me.value,_t),Me!==null&&(H=f(Me,H,ee),Se===null?Vt=Me:Se.sibling=Me,Se=Me);return me&&ra(W,ee),Vt}for(Zt=s(Zt);!Me.done;ee++,Me=$.next())Me=nt(Zt,W,ee,Me.value,_t),Me!==null&&(t&&(hn=Me.alternate,hn!==null&&Zt.delete(hn.key===null?ee:hn.key)),H=f(Me,H,ee),Se===null?Vt=Me:Se.sibling=Me,Se=Me);return t&&Zt.forEach(function(pE){return n(W,pE)}),me&&ra(W,ee),Vt}function ue(W,H,$,_t){if(typeof $=="object"&&$!==null&&$.type===ct&&$.key===null&&$.props.ref===void 0&&($=$.props.children),typeof $=="object"&&$!==null){switch($.$$typeof){case R:t:{for(var Vt=$.key;H!==null;){if(H.key===Vt){if(Vt=$.type,Vt===ct){if(H.tag===7){a(W,H.sibling),_t=u(H,$.props.children),Ia(_t,$),_t.return=W,W=_t;break t}}else if(H.elementType===Vt||typeof Vt=="object"&&Vt!==null&&Vt.$$typeof===ft&&Ar(Vt)===H.type){a(W,H.sibling),_t=u(H,$.props),Ia(_t,$),_t.return=W,W=_t;break t}a(W,H);break}else n(W,H);H=H.sibling}$.type===ct?(_t=yr($.props.children,W.mode,_t,$.key),Ia(_t,$),_t.return=W,W=_t):(_t=jl($.type,$.key,$.props,null,W.mode,_t),Ia(_t,$),_t.return=W,W=_t)}return _(W);case U:t:{for(Vt=$.key;H!==null;){if(H.key===Vt)if(H.tag===4&&H.stateNode.containerInfo===$.containerInfo&&H.stateNode.implementation===$.implementation){a(W,H.sibling),_t=u(H,$.children||[]),_t.return=W,W=_t;break t}else{a(W,H);break}else n(W,H);H=H.sibling}_t=pf($,W.mode,_t),_t.return=W,W=_t}return _(W);case ft:return $=Ar($),ue(W,H,$,_t)}if($t($))return Ot(W,H,$,_t);if(xt($)){if(Vt=xt($),typeof Vt!="function")throw Error(r(150));return $=Vt.call($),Wt(W,H,$,_t)}if(typeof $.then=="function")return ue(W,H,tu($),_t);if($.$$typeof===it)return ue(W,H,Kl(W,$),_t);eu(W,$)}return typeof $=="string"&&$!==""||typeof $=="number"||typeof $=="bigint"?($=""+$,H!==null&&H.tag===6?(a(W,H.sibling),_t=u(H,$),_t.return=W,W=_t):(a(W,H),_t=df($,W.mode,_t),_t.return=W,W=_t),_(W)):a(W,H)}return function(W,H,$,_t){try{Po=0;var Vt=ue(W,H,$,_t);return ps=null,Vt}catch(Zt){if(Zt===ds||Zt===Jl)throw Zt;var Se=Xn(29,Zt,null,W.mode);return Se.lanes=_t,Se.return=W,Se}finally{}}}var wr=Rm(!0),wm=Rm(!1),Ba=!1;function bf(t){t.updateQueue={baseState:t.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Tf(t,n){t=t.updateQueue,n.updateQueue===t&&(n.updateQueue={baseState:t.baseState,firstBaseUpdate:t.firstBaseUpdate,lastBaseUpdate:t.lastBaseUpdate,shared:t.shared,callbacks:null})}function Fa(t){return{lane:t,tag:0,payload:null,callback:null,next:null}}function Ha(t,n,a){var s=t.updateQueue;if(s===null)return null;if(s=s.shared,(we&2)!==0){var u=s.pending;return u===null?n.next=n:(n.next=u.next,u.next=n),s.pending=n,n=kl(t),fm(t,null,a),n}return Vl(t,s,n,a),kl(t)}function zo(t,n,a){if(n=n.updateQueue,n!==null&&(n=n.shared,(a&4194048)!==0)){var s=n.lanes;s&=t.pendingLanes,a|=s,n.lanes=a,ne(t,a)}}function Af(t,n){var a=t.updateQueue,s=t.alternate;if(s!==null&&(s=s.updateQueue,a===s)){var u=null,f=null;if(a=a.firstBaseUpdate,a!==null){do{var _={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};f===null?u=f=_:f=f.next=_,a=a.next}while(a!==null);f===null?u=f=n:f=f.next=n}else u=f=n;a={baseState:s.baseState,firstBaseUpdate:u,lastBaseUpdate:f,shared:s.shared,callbacks:s.callbacks},t.updateQueue=a;return}t=a.lastBaseUpdate,t===null?a.firstBaseUpdate=n:t.next=n,a.lastBaseUpdate=n}var Rf=!1;function Io(){if(Rf){var t=hs;if(t!==null)throw t}}function Bo(t,n,a,s){Rf=!1;var u=t.updateQueue;Ba=!1;var f=u.firstBaseUpdate,_=u.lastBaseUpdate,E=u.shared.pending;if(E!==null){u.shared.pending=null;var P=E,q=P.next;P.next=null,_===null?f=q:_.next=q,_=P;var rt=t.alternate;rt!==null&&(rt=rt.updateQueue,E=rt.lastBaseUpdate,E!==_&&(E===null?rt.firstBaseUpdate=q:E.next=q,rt.lastBaseUpdate=P))}if(f!==null){var yt=u.baseState;_=0,rt=q=P=null,E=f;do{var j=E.lane&-536870913,nt=j!==E.lane;if(nt?(xe&j)===j:(s&j)===j){j!==0&&j===br&&(Rf=!0),rt!==null&&(rt=rt.next={lane:0,tag:E.tag,payload:E.payload,callback:null,next:null});t:{var Ot=t,Wt=E;j=n;var ue=a;switch(Wt.tag){case 1:if(Ot=Wt.payload,typeof Ot=="function"){yt=Ot.call(ue,yt,j);break t}yt=Ot;break t;case 3:Ot.flags=Ot.flags&-65537|128;case 0:if(Ot=Wt.payload,j=typeof Ot=="function"?Ot.call(ue,yt,j):Ot,j==null)break t;yt=D({},yt,j);break t;case 2:Ba=!0}}j=E.callback,j!==null&&(t.flags|=64,nt&&(t.flags|=8192),nt=u.callbacks,nt===null?u.callbacks=[j]:nt.push(j))}else nt={lane:j,tag:E.tag,payload:E.payload,callback:E.callback,next:null},rt===null?(q=rt=nt,P=yt):rt=rt.next=nt,_|=j;if(E=E.next,E===null){if(E=u.shared.pending,E===null)break;nt=E,E=nt.next,nt.next=null,u.lastBaseUpdate=nt,u.shared.pending=null}}while(!0);rt===null&&(P=yt),u.baseState=P,u.firstBaseUpdate=q,u.lastBaseUpdate=rt,f===null&&(u.shared.lanes=0),qa|=_,t.lanes=_,t.memoizedState=yt}}function Cm(t,n){if(typeof t!="function")throw Error(r(191,t));t.call(n)}function Dm(t,n){var a=t.callbacks;if(a!==null)for(t.callbacks=null,t=0;t<a.length;t++)Cm(a[t],n)}var Ga=qt(null),nu=qt(0);function Lm(t,n){t=ha,kt(nu,t),kt(Ga,n),ha=t|n.baseLanes}function wf(){kt(nu,ha),kt(Ga,Ga.current)}function Cf(){ha=nu.current,se(Ga),se(nu)}var bn=qt(null),Ln=null;function Va(t){var n=t.alternate;kt(Tn,Tn.current&1),kt(bn,t),Ln===null&&(n===null||Ga.current!==null||n.memoizedState!==null)&&(Ln=t)}function Df(t){kt(Tn,Tn.current),kt(bn,t),Ln===null&&(Ln=t)}function Um(t){t.tag===22?(kt(Tn,Tn.current),kt(bn,t),Ln===null&&(Ln=t)):ka()}function ka(){kt(Tn,Tn.current),kt(bn,bn.current)}function $n(t){se(bn),Ln===t&&(Ln=null),se(Tn)}var Tn=qt(0);function Fo(t,n){kt(bn,bn.current),kt(Tn,n)}function Lf(t){se(Tn),se(bn),Ln===t&&(Ln=null)}function iu(t){for(var n=t;n!==null;){if(n.tag===13){var a=n.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||$h(a)||td(a)))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!=="independent"){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}var la=0,le=null,ze=null,cn=null,au=!1,ms=!1,Cr=!1,ru=0,Ho=0,gs=null,PS=0;function nn(){throw Error(r(321))}function Uf(t,n){if(n===null)return!1;for(var a=0;a<n.length&&a<t.length;a++)if(!Jn(t[a],n[a]))return!1;return!0}function Nf(t,n,a,s,u,f){return la=f,le=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,bt.H=t===null||t.memoizedState===null?mg:gg,Cr=!1,f=a(s,u),Cr=!1,ms&&(f=Om(n,a,s,u)),Nm(t),f}function Nm(t){bt.H=hu;var n=ze!==null&&ze.next!==null;if(la=0,cn=ze=le=null,au=!1,Ho=0,gs=null,n)throw Error(r(300));t===null||fn||(t=t.dependencies,t!==null&&Zl(t)&&(fn=!0))}function Om(t,n,a,s){le=t;var u=0;do{if(ms&&(gs=null),Ho=0,ms=!1,25<=u)throw Error(r(301));if(u+=1,cn=ze=null,t.updateQueue!=null){var f=t.updateQueue;f.lastEffect=null,f.events=null,f.stores=null,f.memoCache!=null&&(f.memoCache.index=0)}bt.H=kS,f=n(a,s)}while(ms);return f}function zS(){var t=bt.H,n=t.useState()[0];return n=typeof n.then=="function"?Go(n):n,t=t.useState()[0],(ze!==null?ze.memoizedState:null)!==t&&(le.flags|=1024),n}function Of(){var t=ru!==0;return ru=0,t}function Pf(t,n,a){n.updateQueue=t.updateQueue,n.flags&=-2053,t.lanes&=~a}function zf(t){if(au){for(t=t.memoizedState;t!==null;){var n=t.queue;n!==null&&(n.pending=null),t=t.next}au=!1}la=0,cn=ze=le=null,ms=!1,Ho=ru=0,gs=null}function Bn(){var t={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return cn===null?le.memoizedState=cn=t:cn=cn.next=t,cn}function rn(){if(ze===null){var t=le.alternate;t=t!==null?t.memoizedState:null}else t=ze.next;var n=cn===null?le.memoizedState:cn.next;if(n!==null)cn=n,ze=t;else{if(t===null)throw le.alternate===null?Error(r(467)):Error(r(310));ze=t,t={memoizedState:ze.memoizedState,baseState:ze.baseState,baseQueue:ze.baseQueue,queue:ze.queue,next:null},cn===null?le.memoizedState=cn=t:cn=cn.next=t}return cn}function su(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Go(t){var n=Ho;return Ho+=1,gs===null&&(gs=[]),t=bm(gs,t,n),n=le,(cn===null?n.memoizedState:cn.next)===null&&(n=n.alternate,bt.H=n===null||n.memoizedState===null?mg:gg),t}function ou(t){if(t!==null&&typeof t=="object"){if(typeof t.then=="function")return Go(t);if(t.$$typeof===X)return;if(t.$$typeof===it)return En(t)}throw Error(r(438,String(t)))}function If(t){var n=null,a=le.updateQueue;if(a!==null&&(n=a.memoCache),n==null){var s=le.alternate;s!==null&&(s=s.updateQueue,s!==null&&(s=s.memoCache,s!=null&&(n={data:s.data.map(function(u){return u.slice()}),index:0})))}if(n==null&&(n={data:[],index:0}),a===null&&(a=su(),le.updateQueue=a),a.memoCache=n,a=n.data[n.index],a===void 0)for(a=n.data[n.index]=Array(t),s=0;s<t;s++)a[s]=Et;return n.index++,a}function ua(t,n){return typeof n=="function"?n(t):n}function lu(t){var n=rn();return Bf(n,ze,t)}function Bf(t,n,a){var s=t.queue;if(s===null)throw Error(r(311));s.lastRenderedReducer=a;var u=t.baseQueue,f=s.pending;if(f!==null){if(u!==null){var _=u.next;u.next=f.next,f.next=_}n.baseQueue=u=f,s.pending=null}if(f=t.baseState,u===null)t.memoizedState=f;else{n=u.next;var E=_=null,P=null,q=n,rt=!1;do{var yt=q.lane&-536870913;if(yt!==q.lane?(xe&yt)===yt:(la&yt)===yt){var j=q.revertLane;if(j===0)P!==null&&(P=P.next={lane:0,revertLane:0,gesture:null,action:q.action,hasEagerState:q.hasEagerState,eagerState:q.eagerState,next:null}),yt===br&&(rt=!0);else if((la&j)===j){q=q.next,j===br&&(rt=!0);continue}else yt={lane:0,revertLane:q.revertLane,gesture:null,action:q.action,hasEagerState:q.hasEagerState,eagerState:q.eagerState,next:null},P===null?(E=P=yt,_=f):P=P.next=yt,le.lanes|=j,qa|=j;yt=q.action,Cr&&a(f,yt),f=q.hasEagerState?q.eagerState:a(f,yt)}else j={lane:yt,revertLane:q.revertLane,gesture:q.gesture,action:q.action,hasEagerState:q.hasEagerState,eagerState:q.eagerState,next:null},P===null?(E=P=j,_=f):P=P.next=j,le.lanes|=yt,qa|=yt;q=q.next}while(q!==null&&q!==n);if(P===null?_=f:P.next=E,!Jn(f,t.memoizedState)&&(fn=!0,rt&&(a=hs,a!==null)))throw a;t.memoizedState=f,t.baseState=_,t.baseQueue=P,s.lastRenderedState=f}return u===null&&(s.lanes=0),[t.memoizedState,s.dispatch]}function Ff(t){var n=rn(),a=n.queue;if(a===null)throw Error(r(311));a.lastRenderedReducer=t;var s=a.dispatch,u=a.pending,f=n.memoizedState;if(u!==null){a.pending=null;var _=u=u.next;do f=t(f,_.action),_=_.next;while(_!==u);Jn(f,n.memoizedState)||(fn=!0),n.memoizedState=f,n.baseQueue===null&&(n.baseState=f),a.lastRenderedState=f}return[f,s]}function Pm(t,n,a){var s=le,u=rn(),f=me;if(f){if(a===void 0)throw Error(r(407));a=a()}else a=n();var _=!Jn((ze||u).memoizedState,a);if(_&&(u.memoizedState=a,fn=!0),u=u.queue,Vf(Bm.bind(null,s,u,t),[t]),t=u.getSnapshot!==n||_||cn!==null&&(cn.memoizedState.tag&1)!==0,vs(t?9:8,{destroy:void 0},Im.bind(null,s,u,a,n),null),t){if(s.flags|=2048,Be===null)throw Error(r(349));f||(la&127)!==0||zm(s,n,a)}return a}function zm(t,n,a){t.flags|=16384,t={getSnapshot:n,value:a},n=le.updateQueue,n===null?(n=su(),le.updateQueue=n,n.stores=[t]):(a=n.stores,a===null?n.stores=[t]:a.push(t))}function Im(t,n,a,s){n.value=a,n.getSnapshot=s,Fm(n)&&Hm(t)}function Bm(t,n,a){return a(function(){Fm(n)&&Hm(t)})}function Fm(t){var n=t.getSnapshot;t=t.value;try{var a=n();return!Jn(t,a)}catch{return!0}}function Hm(t){var n=_r(t,2);n!==null&&Zn(n,t,2)}function Hf(t){var n=Bn();if(typeof t=="function"){var a=t;if(t=a(),Cr){Xe(!0);try{a()}finally{Xe(!1)}}}return n.memoizedState=n.baseState=t,n.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:ua,lastRenderedState:t},n}function Gm(t,n,a,s){return t.baseState=a,Bf(t,ze,typeof s=="function"?s:ua)}function IS(t,n,a,s,u){if(fu(t))throw Error(r(485));if(t=n.action,t!==null){var f={payload:u,action:t,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(_){f.listeners.push(_)}};bt.T!==null?a(!0):f.isTransition=!1,s(f),a=n.pending,a===null?(f.next=n.pending=f,Vm(n,f)):(f.next=a.next,n.pending=a.next=f)}}function Vm(t,n){var a=n.action,s=n.payload,u=t.state;if(n.isTransition){var f=bt.T,_={};_.types=f!==null?f.types:null,bt.T=_;try{var E=a(u,s),P=bt.S;P!==null&&P(_,E),km(t,n,E)}catch(q){Gf(t,n,q)}finally{f!==null&&_.types!==null&&(f.types=_.types),bt.T=f}}else try{f=a(u,s),km(t,n,f)}catch(q){Gf(t,n,q)}}function km(t,n,a){a!==null&&typeof a=="object"&&typeof a.then=="function"?a.then(function(s){jm(t,n,s)},function(s){return Gf(t,n,s)}):jm(t,n,a)}function jm(t,n,a){n.status="fulfilled",n.value=a,Xm(n),t.state=a,n=t.pending,n!==null&&(a=n.next,a===n?t.pending=null:(a=a.next,n.next=a,Vm(t,a)))}function Gf(t,n,a){var s=t.pending;if(t.pending=null,s!==null){s=s.next;do n.status="rejected",n.reason=a,Xm(n),n=n.next;while(n!==s)}t.action=null}function Xm(t){t=t.listeners;for(var n=0;n<t.length;n++)(0,t[n])()}function Wm(t,n){return n}function qm(t,n){if(me){var a=Be.formState;if(a!==null){t:{var s=le;if(me){if(He){e:{for(var u=He,f=di;u.nodeType!==8;){if(!f){u=null;break e}if(u=mi(u.nextSibling),u===null){u=null;break e}}f=u.data,u=f==="F!"||f==="F"?u:null}if(u){He=mi(u.nextSibling),s=u.data==="F!";break t}}Pa(s)}s=!1}s&&(n=a[0])}}return a=Bn(),a.memoizedState=a.baseState=n,s={pending:null,lanes:0,dispatch:null,lastRenderedReducer:Wm,lastRenderedState:n},a.queue=s,a=hg.bind(null,le,s),s.dispatch=a,s=Hf(!1),f=qf.bind(null,le,!1,s.queue),s=Bn(),u={state:n,dispatch:null,action:t,pending:null},s.queue=u,a=IS.bind(null,le,u,f,a),u.dispatch=a,s.memoizedState=t,[n,a,!1]}function Ym(t){var n=rn();return Zm(n,ze,t)}function Zm(t,n,a){if(n=Bf(t,n,Wm)[0],t=lu(ua)[0],typeof n=="object"&&n!==null&&typeof n.then=="function")try{var s=Go(n)}catch(_){throw _===ds?Jl:_}else s=n;n=rn();var u=n.queue,f=u.dispatch;return a!==n.memoizedState&&(le.flags|=2048,vs(9,{destroy:void 0},BS.bind(null,u,a),null)),[s,f,t]}function BS(t,n){t.action=n}function Km(t){var n=rn(),a=ze;if(a!==null)return Zm(n,a,t);rn(),n=n.memoizedState,a=rn();var s=a.queue.dispatch;return a.memoizedState=t,[n,s,!1]}function vs(t,n,a,s){return t={tag:t,create:a,deps:s,inst:n,next:null},n=le.updateQueue,n===null&&(n=su(),le.updateQueue=n),a=n.lastEffect,a===null?n.lastEffect=t.next=t:(s=a.next,a.next=t,t.next=s,n.lastEffect=t),t}function Qm(){return rn().memoizedState}function uu(t,n,a,s){var u=Bn();le.flags|=t,u.memoizedState=vs(1|n,{destroy:void 0},a,s===void 0?null:s)}function cu(t,n,a,s){var u=rn();s=s===void 0?null:s;var f=u.memoizedState.inst;ze!==null&&s!==null&&Uf(s,ze.memoizedState.deps)?u.memoizedState=vs(n,f,a,s):(le.flags|=t,u.memoizedState=vs(1|n,f,a,s))}function Jm(t,n){uu(8390656,8,t,n)}function Vf(t,n){cu(2048,8,t,n)}function FS(t){le.flags|=4;var n=le.updateQueue;if(n===null)n=su(),le.updateQueue=n,n.events=[t];else{var a=n.events;a===null?n.events=[t]:a.push(t)}}function $m(t){var n=rn().memoizedState;return FS({ref:n,nextImpl:t}),function(){if((we&2)!==0)throw Error(r(440));return n.impl.apply(void 0,arguments)}}function tg(t,n){return cu(4,2,t,n)}function eg(t,n){return cu(4,4,t,n)}function ng(t,n){if(typeof n=="function"){t=t();var a=n(t);return function(){typeof a=="function"?a():n(null)}}if(n!=null)return t=t(),n.current=t,function(){n.current=null}}function ig(t,n,a){a=a!=null?a.concat([t]):null,cu(4,4,ng.bind(null,n,t),a)}function kf(){}function ag(t,n){var a=rn();n=n===void 0?null:n;var s=a.memoizedState;return n!==null&&Uf(n,s[1])?s[0]:(a.memoizedState=[t,n],t)}function rg(t,n){var a=rn();n=n===void 0?null:n;var s=a.memoizedState;if(n!==null&&Uf(n,s[1]))return s[0];if(s=t(),Cr){Xe(!0);try{t()}finally{Xe(!1)}}return a.memoizedState=[s,n],s}function jf(t,n,a){return a===void 0||(la&1073741824)!==0&&(xe&261930)===0?t.memoizedState=n:(t.memoizedState=a,t=m0(),le.lanes|=t,qa|=t,a)}function sg(t,n,a,s){return Jn(a,n)?a:Ga.current!==null?(t=jf(t,a,s),Jn(t,n)||(fn=!0),t):(la&106)===0||(la&1073741824)!==0&&(xe&261930)===0?(fn=!0,t.memoizedState=a):(t=m0(),le.lanes|=t,qa|=t,n)}function og(t,n,a,s,u){var f=V.p;V.p=f!==0&&8>f?f:8;var _=bt.T,E={};E.types=_!==null?_.types:null,bt.T=E,qf(t,!1,n,a);try{var P=u(),q=bt.S;if(q!==null&&q(E,P),P!==null&&typeof P=="object"&&typeof P.then=="function"){var rt=OS(P,s);Vo(t,n,rt,ii(t))}else Vo(t,n,s,ii(t))}catch(yt){Vo(t,n,{then:function(){},status:"rejected",reason:yt},ii())}finally{V.p=f,_!==null&&E.types!==null&&(_.types=E.types),bt.T=_}}function HS(){}function Xf(t,n,a,s){if(t.tag!==5)throw Error(r(476));var u=lg(t).queue;og(t,u,n,Tt,a===null?HS:function(){return ug(t),a(s)})}function lg(t){var n=t.memoizedState;if(n!==null)return n;n={memoizedState:Tt,baseState:Tt,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ua,lastRenderedState:Tt},next:null};var a={};return n.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ua,lastRenderedState:a},next:null},t.memoizedState=n,t=t.alternate,t!==null&&(t.memoizedState=n),n}function ug(t){var n=lg(t);n.next===null&&(n=t.alternate.memoizedState),Vo(t,n.next.queue,{},ii())}function Wf(){return En(zs)}function cg(){return rn().memoizedState}function fg(){return rn().memoizedState}function GS(t){for(var n=t.return;n!==null;){switch(n.tag){case 24:case 3:var a=ii();t=Fa(a);var s=Ha(n,t,a);s!==null&&(Zn(s,n,a),zo(s,n,a)),n={cache:xf()},t.payload=n;return}n=n.return}}function VS(t,n,a){var s=ii();a={lane:s,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},fu(t)?dg(n,a):(a=ff(t,n,a,s),a!==null&&(Zn(a,t,s),pg(a,n,s)))}function hg(t,n,a){var s=ii();Vo(t,n,a,s)}function Vo(t,n,a,s){var u={lane:s,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(fu(t))dg(n,u);else{var f=t.alternate;if(t.lanes===0&&(f===null||f.lanes===0)&&(f=n.lastRenderedReducer,f!==null))try{var _=n.lastRenderedState,E=f(_,a);if(u.hasEagerState=!0,u.eagerState=E,Jn(E,_))return Vl(t,n,u,0),Be===null&&Gl(),!1}catch{}finally{}if(a=ff(t,n,u,s),a!==null)return Zn(a,t,s),pg(a,n,s),!0}return!1}function qf(t,n,a,s){if(s={lane:2,revertLane:Ih(),gesture:null,action:s,hasEagerState:!1,eagerState:null,next:null},fu(t)){if(n)throw Error(r(479))}else n=ff(t,a,s,2),n!==null&&Zn(n,t,2)}function fu(t){var n=t.alternate;return t===le||n!==null&&n===le}function dg(t,n){ms=au=!0;var a=t.pending;a===null?n.next=n:(n.next=a.next,a.next=n),t.pending=n}function pg(t,n,a){if((a&4194048)!==0){var s=n.lanes;s&=t.pendingLanes,a|=s,n.lanes=a,ne(t,a)}}var hu={readContext:En,use:ou,useCallback:nn,useContext:nn,useEffect:nn,useImperativeHandle:nn,useLayoutEffect:nn,useInsertionEffect:nn,useMemo:nn,useReducer:nn,useRef:nn,useState:nn,useDebugValue:nn,useDeferredValue:nn,useTransition:nn,useSyncExternalStore:nn,useId:nn,useHostTransitionStatus:nn,useFormState:nn,useActionState:nn,useOptimistic:nn,useMemoCache:nn,useCacheRefresh:nn,useEffectEvent:nn},mg={readContext:En,use:ou,useCallback:function(t,n){return Bn().memoizedState=[t,n===void 0?null:n],t},useContext:En,useEffect:Jm,useImperativeHandle:function(t,n,a){a=a!=null?a.concat([t]):null,uu(4194308,4,ng.bind(null,n,t),a)},useLayoutEffect:function(t,n){return uu(4194308,4,t,n)},useInsertionEffect:function(t,n){uu(4,2,t,n)},useMemo:function(t,n){var a=Bn();n=n===void 0?null:n;var s=t();if(Cr){Xe(!0);try{t()}finally{Xe(!1)}}return a.memoizedState=[s,n],s},useReducer:function(t,n,a){var s=Bn();if(a!==void 0){var u=a(n);if(Cr){Xe(!0);try{a(n)}finally{Xe(!1)}}}else u=n;return s.memoizedState=s.baseState=u,t={pending:null,lanes:0,dispatch:null,lastRenderedReducer:t,lastRenderedState:u},s.queue=t,t=t.dispatch=VS.bind(null,le,t),[s.memoizedState,t]},useRef:function(t){var n=Bn();return t={current:t},n.memoizedState=t},useState:function(t){t=Hf(t);var n=t.queue,a=hg.bind(null,le,n);return n.dispatch=a,[t.memoizedState,a]},useDebugValue:kf,useDeferredValue:function(t,n){var a=Bn();return jf(a,t,n)},useTransition:function(){var t=Hf(!1);return t=og.bind(null,le,t.queue,!0,!1),Bn().memoizedState=t,[!1,t]},useSyncExternalStore:function(t,n,a){var s=le,u=Bn();if(me){if(a===void 0)throw Error(r(407));a=a()}else{if(a=n(),Be===null)throw Error(r(349));(xe&127)!==0||zm(s,n,a)}u.memoizedState=a;var f={value:a,getSnapshot:n};return u.queue=f,Jm(Bm.bind(null,s,f,t),[t]),s.flags|=2048,vs(9,{destroy:void 0},Im.bind(null,s,f,a,n),null),a},useId:function(){var t=Bn(),n=Be.identifierPrefix;if(me){var a=Fi,s=Bi;a=(s&~(1<<32-Dn(s)-1)).toString(32)+a,n="_"+n+"R_"+a,a=ru++,0<a&&(n+="H"+a.toString(32)),n+="_"}else a=PS++,n="_"+n+"r_"+a.toString(32)+"_";return t.memoizedState=n},useHostTransitionStatus:Wf,useFormState:qm,useActionState:qm,useOptimistic:function(t){var n=Bn();n.memoizedState=n.baseState=t;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return n.queue=a,n=qf.bind(null,le,!0,a),a.dispatch=n,[t,n]},useMemoCache:If,useCacheRefresh:function(){return Bn().memoizedState=GS.bind(null,le)},useEffectEvent:function(t){var n=Bn(),a={impl:t};return n.memoizedState=a,function(){if((we&2)!==0)throw Error(r(440));return a.impl.apply(void 0,arguments)}}},gg={readContext:En,use:ou,useCallback:ag,useContext:En,useEffect:Vf,useImperativeHandle:ig,useInsertionEffect:tg,useLayoutEffect:eg,useMemo:rg,useReducer:lu,useRef:Qm,useState:function(){return lu(ua)},useDebugValue:kf,useDeferredValue:function(t,n){var a=rn();return sg(a,ze.memoizedState,t,n)},useTransition:function(){var t=lu(ua)[0],n=rn().memoizedState;return[typeof t=="boolean"?t:Go(t),n]},useSyncExternalStore:Pm,useId:cg,useHostTransitionStatus:Wf,useFormState:Ym,useActionState:Ym,useOptimistic:function(t,n){var a=rn();return Gm(a,ze,t,n)},useMemoCache:If,useCacheRefresh:fg,useEffectEvent:$m},kS={readContext:En,use:ou,useCallback:ag,useContext:En,useEffect:Vf,useImperativeHandle:ig,useInsertionEffect:tg,useLayoutEffect:eg,useMemo:rg,useReducer:Ff,useRef:Qm,useState:function(){return Ff(ua)},useDebugValue:kf,useDeferredValue:function(t,n){var a=rn();return ze===null?jf(a,t,n):sg(a,ze.memoizedState,t,n)},useTransition:function(){var t=Ff(ua)[0],n=rn().memoizedState;return[typeof t=="boolean"?t:Go(t),n]},useSyncExternalStore:Pm,useId:cg,useHostTransitionStatus:Wf,useFormState:Km,useActionState:Km,useOptimistic:function(t,n){var a=rn();return ze!==null?Gm(a,ze,t,n):(a.baseState=t,[t,a.queue.dispatch])},useMemoCache:If,useCacheRefresh:fg,useEffectEvent:$m};function Yf(t,n,a,s){n=t.memoizedState,a=a(s,n),a=a==null?n:D({},n,a),t.memoizedState=a,t.lanes===0&&(t.updateQueue.baseState=a)}var Zf={enqueueSetState:function(t,n,a){t=t._reactInternals;var s=ii(),u=Fa(s);u.payload=n,a!=null&&(u.callback=a),n=Ha(t,u,s),n!==null&&(Zn(n,t,s),zo(n,t,s))},enqueueReplaceState:function(t,n,a){t=t._reactInternals;var s=ii(),u=Fa(s);u.tag=1,u.payload=n,a!=null&&(u.callback=a),n=Ha(t,u,s),n!==null&&(Zn(n,t,s),zo(n,t,s))},enqueueForceUpdate:function(t,n){t=t._reactInternals;var a=ii(),s=Fa(a);s.tag=2,n!=null&&(s.callback=n),n=Ha(t,s,a),n!==null&&(Zn(n,t,a),zo(n,t,a))}};function vg(t,n,a,s,u,f,_){return t=t.stateNode,typeof t.shouldComponentUpdate=="function"?t.shouldComponentUpdate(s,f,_):n.prototype&&n.prototype.isPureReactComponent?!wo(a,s)||!wo(u,f):!0}function _g(t,n,a,s){t=n.state,typeof n.componentWillReceiveProps=="function"&&n.componentWillReceiveProps(a,s),typeof n.UNSAFE_componentWillReceiveProps=="function"&&n.UNSAFE_componentWillReceiveProps(a,s),n.state!==t&&Zf.enqueueReplaceState(n,n.state,null)}function Dr(t,n){var a=n;if("ref"in n){a={};for(var s in n)s!=="ref"&&(a[s]=n[s])}if(t=t.defaultProps){a===n&&(a=D({},a));for(var u in t)a[u]===void 0&&(a[u]=t[u])}return a}function yg(t){Hl(t)}function xg(t){console.error(t)}function Sg(t){Hl(t)}function du(t,n){try{var a=t.onUncaughtError;a(n.value,{componentStack:n.stack})}catch(s){setTimeout(function(){throw s})}}function Mg(t,n,a){try{var s=t.onCaughtError;s(a.value,{componentStack:a.stack,errorBoundary:n.tag===1?n.stateNode:null})}catch(u){setTimeout(function(){throw u})}}function Kf(t,n,a){return a=Fa(a),a.tag=3,a.payload={element:null},a.callback=function(){du(t,n)},a}function Eg(t){return t=Fa(t),t.tag=3,t}function bg(t,n,a,s){var u=a.type.getDerivedStateFromError;if(typeof u=="function"){var f=s.value;t.payload=function(){return u(f)},t.callback=function(){Mg(n,a,s)}}var _=a.stateNode;_!==null&&typeof _.componentDidCatch=="function"&&(t.callback=function(){Mg(n,a,s),typeof u!="function"&&(Ya===null?Ya=new Set([this]):Ya.add(this));var E=s.stack;this.componentDidCatch(s.value,{componentStack:E!==null?E:""})})}function jS(t,n,a,s,u){if(a.flags|=32768,s!==null&&typeof s=="object"&&typeof s.then=="function"){if(n=a.alternate,n!==null&&Mr(n,a,u,!0),a=bn.current,a!==null){switch(a.tag){case 31:case 13:case 19:return Ln===null?Ou():a.alternate===null&&an===0&&(an=3),a.flags&=-257,a.flags|=65536,a.lanes=u,s===$l?a.flags|=16384:(n=a.updateQueue,n===null?a.updateQueue=new Set([s]):n.add(s),Oh(t,s,u)),!1;case 22:return a.flags|=65536,s===$l?a.flags|=16384:(n=a.updateQueue,n===null?(n={transitions:null,markerInstances:null,retryQueue:new Set([s])},a.updateQueue=n):(a=n.retryQueue,a===null?n.retryQueue=new Set([s]):a.add(s)),Oh(t,s,u)),!1}throw Error(r(435,a.tag))}return Oh(t,s,u),Ou(),!1}if(me)return n=bn.current,n!==null?((n.flags&65536)===0&&(n.flags|=256),n.flags|=65536,n.lanes=u,s!==gf&&(t=Error(r(422),{cause:s}),Lo(ci(t,a)))):(s!==gf&&(n=Error(r(423),{cause:s}),Lo(ci(n,a))),t=t.current.alternate,t.flags|=65536,u&=-u,t.lanes|=u,s=ci(s,a),u=Kf(t.stateNode,s,u),Af(t,u),an!==4&&(an=2)),!1;var f=Error(r(520),{cause:s});if(f=ci(f,a),Ko===null?Ko=[f]:Ko.push(f),an!==4&&(an=2),n===null)return!0;s=ci(s,a),a=n;do{switch(a.tag){case 3:return a.flags|=65536,t=u&-u,a.lanes|=t,t=Kf(a.stateNode,s,t),Af(a,t),!1;case 1:if(n=a.type,f=a.stateNode,(a.flags&128)===0&&(typeof n.getDerivedStateFromError=="function"||f!==null&&typeof f.componentDidCatch=="function"&&(Ya===null||!Ya.has(f))))return a.flags|=65536,u&=-u,a.lanes|=u,u=Eg(u),bg(u,t,a,s),Af(a,u),!1;break;case 22:if(a.memoizedState!==null)return a.flags|=65536,!1}a=a.return}while(a!==null);return!1}var Qf=Error(r(461)),fn=!1;function pn(t,n,a,s){n.child=t===null?wm(n,null,a,s):wr(n,t.child,a,s)}function Tg(t,n,a,s,u){a=a.render;var f=n.ref;if("ref"in s){var _={};for(var E in s)E!=="ref"&&(_[E]=s[E])}else _=s;return Er(n),s=Nf(t,n,a,_,f,u),E=Of(),t!==null&&!fn?(Pf(t,n,u),ca(t,n,u)):(me&&E&&Wl(n),n.flags|=1,pn(t,n,s,u),n.child)}function Ag(t,n,a,s,u){if(t===null){var f=a.type;return typeof f=="function"&&!hf(f)&&f.defaultProps===void 0&&a.compare===null?(n.tag=15,n.type=f,Rg(t,n,f,s,u)):(t=jl(a.type,null,s,n,n.mode,u),t.ref=n.ref,t.return=n,n.child=t)}if(f=t.child,!rh(t,u)){var _=f.memoizedProps;if(a=a.compare,a=a!==null?a:wo,a(_,s)&&t.ref===n.ref)return ca(t,n,u)}return n.flags|=1,t=aa(f,s),t.ref=n.ref,t.return=n,n.child=t}function Rg(t,n,a,s,u){if(t!==null){var f=t.memoizedProps;if(wo(f,s)&&t.ref===n.ref)if(fn=!1,n.pendingProps=s=f,rh(t,u))(t.flags&131072)!==0&&(fn=!0);else return n.lanes=t.lanes,ca(t,n,u)}return Jf(t,n,a,s,u)}function wg(t,n,a,s){var u=s.children,f=t!==null?t.memoizedState:null;if(t===null&&n.stateNode===null&&(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),s.mode==="hidden"){if((n.flags&128)!==0){if(f=f!==null?f.baseLanes|a:a,t!==null){for(s=n.child=t.child,u=0;s!==null;)u=u|s.lanes|s.childLanes,s=s.sibling;s=u&~f}else s=0,n.child=null;return Cg(t,n,f,a,s)}if((a&536870912)!==0)n.memoizedState={baseLanes:0,cachePool:null},t!==null&&Ql(n,f!==null?f.cachePool:null),f!==null?Lm(n,f):wf(),Um(n);else return s=n.lanes=536870912,Cg(t,n,f!==null?f.baseLanes|a:a,a,s)}else f!==null?(Ql(n,f.cachePool),Lm(n,f),ka(),n.memoizedState=null):(t!==null&&Ql(n,null),wf(),ka());return pn(t,n,u,a),n.child}function ko(t,n){return t!==null&&t.tag===22||n.stateNode!==null||(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),n.sibling}function Cg(t,n,a,s,u){var f=Mf();return f=f===null?null:{parent:un._currentValue,pool:f},n.memoizedState={baseLanes:a,cachePool:f},t!==null&&Ql(n,null),wf(),Um(n),t!==null&&Mr(t,n,s,!0),n.childLanes=u,null}function pu(t,n){return n=mu({mode:n.mode,children:n.children},t.mode),n.ref=t.ref,t.child=n,n.return=t,n}function Dg(t,n,a){return wr(n,t.child,null,a),t=pu(n,n.pendingProps),t.flags|=2,$n(n),n.memoizedState=null,t}function XS(t,n,a){var s=n.pendingProps,u=(n.flags&128)!==0;if(n.flags&=-129,t===null){if(me){if(s.mode==="hidden")return t=pu(n,s),n.lanes=536870912,t.memoizedState={baseLanes:0,cachePool:null},ko(null,t);if(Df(n),(t=He)?(t=nv(t,di),t=t!==null&&t.data==="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:Na!==null?{id:Bi,overflow:Fi}:null,retryLane:536870912,hydrationErrors:null},a=dm(t),a.return=n,n.child=a,yn=n,He=null)):t=null,t===null)throw Pa(n);return n.lanes=536870912,null}return pu(n,s)}var f=t.memoizedState;if(f!==null){var _=f.dehydrated;if(Df(n),u)if(n.flags&256)n.flags&=-257,n=Dg(t,n,a);else if(n.memoizedState!==null)n.child=t.child,n.flags|=128,n=null;else throw Error(r(558));else if(fn||Mr(t,n,a,!1),u=(a&t.childLanes)!==0,fn||u){if(Ga.current===null){if(s=Be,s!==null&&(_=ie(s,a),_!==0&&_!==f.retryLane))throw f.retryLane=_,_r(t,_),Zn(s,t,_),Qf;Ou()}n=Dg(t,n,a)}else t=f.treeContext,He=mi(_.nextSibling),yn=n,me=!0,Oa=null,di=!1,t!==null&&gm(n,t),n=pu(n,s),n.flags|=134221824;return n}return t=aa(t.child,{mode:s.mode,children:s.children}),t.ref=n.ref,n.child=t,t.return=n,t}function _s(t,n){var a=n.ref;if(a===null)t!==null&&t.ref!==null&&(n.flags|=4194816);else{if(typeof a!="function"&&typeof a!="object")throw Error(r(284));(t===null||t.ref!==a)&&(n.flags|=4194816)}}function Jf(t,n,a,s,u){return Er(n),a=Nf(t,n,a,s,void 0,u),s=Of(),t!==null&&!fn?(Pf(t,n,u),ca(t,n,u)):(me&&s&&Wl(n),n.flags|=1,pn(t,n,a,u),n.child)}function Lg(t,n,a,s,u,f){return Er(n),n.updateQueue=null,a=Om(n,s,a,u),Nm(t),s=Of(),t!==null&&!fn?(Pf(t,n,f),ca(t,n,f)):(me&&s&&Wl(n),n.flags|=1,pn(t,n,a,f),n.child)}function Ug(t,n,a,s,u){if(Er(n),n.stateNode===null){var f=ls,_=a.contextType;typeof _=="object"&&_!==null&&(f=En(_)),f=new a(s,f),n.memoizedState=f.state!==null&&f.state!==void 0?f.state:null,f.updater=Zf,n.stateNode=f,f._reactInternals=n,f=n.stateNode,f.props=s,f.state=n.memoizedState,f.refs={},bf(n),_=a.contextType,f.context=typeof _=="object"&&_!==null?En(_):ls,f.state=n.memoizedState,_=a.getDerivedStateFromProps,typeof _=="function"&&(Yf(n,a,_,s),f.state=n.memoizedState),typeof a.getDerivedStateFromProps=="function"||typeof f.getSnapshotBeforeUpdate=="function"||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(_=f.state,typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount(),_!==f.state&&Zf.enqueueReplaceState(f,f.state,null),Bo(n,s,f,u),Io(),f.state=n.memoizedState),typeof f.componentDidMount=="function"&&(n.flags|=4194308),s=!0}else if(t===null){f=n.stateNode;var E=n.memoizedProps,P=Dr(a,E);f.props=P;var q=f.context,rt=a.contextType;_=ls,typeof rt=="object"&&rt!==null&&(_=En(rt));var yt=a.getDerivedStateFromProps;rt=typeof yt=="function"||typeof f.getSnapshotBeforeUpdate=="function",E=n.pendingProps!==E,rt||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(E||q!==_)&&_g(n,f,s,_),Ba=!1;var j=n.memoizedState;f.state=j,Bo(n,s,f,u),Io(),q=n.memoizedState,E||j!==q||Ba?(typeof yt=="function"&&(Yf(n,a,yt,s),q=n.memoizedState),(P=Ba||vg(n,a,P,s,j,q,_))?(rt||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount()),typeof f.componentDidMount=="function"&&(n.flags|=4194308)):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),n.memoizedProps=s,n.memoizedState=q),f.props=s,f.state=q,f.context=_,s=P):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),s=!1)}else{f=n.stateNode,Tf(t,n),_=n.memoizedProps,rt=Dr(a,_),f.props=rt,yt=n.pendingProps,j=f.context,q=a.contextType,P=ls,typeof q=="object"&&q!==null&&(P=En(q)),E=a.getDerivedStateFromProps,(q=typeof E=="function"||typeof f.getSnapshotBeforeUpdate=="function")||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(_!==yt||j!==P)&&_g(n,f,s,P),Ba=!1,j=n.memoizedState,f.state=j,Bo(n,s,f,u),Io();var nt=n.memoizedState;_!==yt||j!==nt||Ba||t!==null&&t.dependencies!==null&&Zl(t.dependencies)?(typeof E=="function"&&(Yf(n,a,E,s),nt=n.memoizedState),(rt=Ba||vg(n,a,rt,s,j,nt,P)||t!==null&&t.dependencies!==null&&Zl(t.dependencies))?(q||typeof f.UNSAFE_componentWillUpdate!="function"&&typeof f.componentWillUpdate!="function"||(typeof f.componentWillUpdate=="function"&&f.componentWillUpdate(s,nt,P),typeof f.UNSAFE_componentWillUpdate=="function"&&f.UNSAFE_componentWillUpdate(s,nt,P)),typeof f.componentDidUpdate=="function"&&(n.flags|=4),typeof f.getSnapshotBeforeUpdate=="function"&&(n.flags|=1024)):(typeof f.componentDidUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=1024),n.memoizedProps=s,n.memoizedState=nt),f.props=s,f.state=nt,f.context=P,s=rt):(typeof f.componentDidUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||_===t.memoizedProps&&j===t.memoizedState||(n.flags|=1024),s=!1)}return f=s,_s(t,n),s=(n.flags&128)!==0,f||s?(f=n.stateNode,a=s&&typeof a.getDerivedStateFromError!="function"?null:f.render(),n.flags|=1,t!==null&&s?(n.child=wr(n,t.child,null,u),n.child=wr(n,null,a,u)):pn(t,n,a,u),n.memoizedState=f.state,t=n.child):t=ca(t,n,u),t}function Ng(t,n,a,s){return xr(),n.flags|=256,pn(t,n,a,s),n.child}var $f={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function th(t){return{baseLanes:t,cachePool:Mm()}}function eh(t,n,a){return t=t!==null?t.childLanes&~a:0,n&&(t|=ni),t}function Og(t,n,a){var s=n.pendingProps,u=!1,f=(n.flags&128)!==0,_;if((_=f)||(_=t!==null&&t.memoizedState===null?!1:(Tn.current&2)!==0),_&&(u=!0,n.flags&=-129),_=(n.flags&32)!==0,n.flags&=-33,t===null){if(me){if(u?Va(n):ka(),(t=He)?(t=nv(t,di),t=t!==null&&t.data!=="&"?t:null,t!==null&&(n.memoizedState={dehydrated:t,treeContext:Na!==null?{id:Bi,overflow:Fi}:null,retryLane:536870912,hydrationErrors:null},a=dm(t),a.return=n,n.child=a,yn=n,He=null)):t=null,t===null)throw Pa(n);return td(t)?n.lanes=32:n.lanes=536870912,null}return f=s.children,s=s.fallback,u?(ka(),u=n.mode,f=mu({mode:"hidden",children:f},u),s=yr(s,u,a,null),f.return=n,s.return=n,f.sibling=s,n.child=f,s=n.child,s.memoizedState=th(a),s.childLanes=eh(t,_,a),n.memoizedState=$f,ko(null,s)):(Va(n),nh(n,f))}var E=t.memoizedState;if(E!==null){var P=E.dehydrated;if(P!==null)return WS(t,n,f,_,s,P,E,a)}return u?(ka(),u=s.fallback,f=n.mode,E=t.child,P=E.sibling,s=aa(E,{mode:"hidden",children:s.children}),s.subtreeFlags=E.subtreeFlags&1206910976,P!==null?u=aa(P,u):(u=yr(u,f,a,null),u.flags|=2),u.return=n,s.return=n,s.sibling=u,n.child=s,ko(null,s),s=n.child,u=t.child.memoizedState,u===null?u=th(a):(f=u.cachePool,f!==null?(E=un._currentValue,f=f.parent!==E?{parent:E,pool:E}:f):f=Mm(),u={baseLanes:u.baseLanes|a,cachePool:f}),s.memoizedState=u,s.childLanes=eh(t,_,a),n.memoizedState=$f,ko(t.child,s)):(Va(n),a=t.child,t=a.sibling,a=aa(a,{mode:"visible",children:s.children}),a.return=n,a.sibling=null,t!==null&&(_=n.deletions,_===null?(n.deletions=[t],n.flags|=16):_.push(t)),n.child=a,n.memoizedState=null,a)}function nh(t,n){return n=mu({mode:"visible",children:n},t.mode),n.return=t,t.child=n}function mu(t,n){return t=Xn(22,t,null,n),t.lanes=0,t}function gu(t,n,a){return wr(n,t.child,null,a),t=nh(n,n.pendingProps.children),t.flags|=2,n.memoizedState=null,t}function WS(t,n,a,s,u,f,_,E){if(a)return n.flags&256?(Va(n),n.flags&=-257,gu(t,n,E)):n.memoizedState!==null?(ka(),n.child=t.child,n.flags|=128,null):(ka(),f=u.fallback,_=n.mode,u=mu({mode:"visible",children:u.children},_),f=yr(f,_,E,null),f.flags|=2,u.return=n,f.return=n,u.sibling=f,n.child=u,wr(n,t.child,null,E),u=n.child,u.memoizedState=th(E),u.childLanes=eh(t,s,E),n.memoizedState=$f,ko(null,u));if(Va(n),td(f)){if(s=f.nextSibling&&f.nextSibling.dataset,s)var P=s.dgst;return s=P,s!==""&&(u=Error(r(419)),u.stack="",u.digest=s,Lo({value:u,source:null,stack:null})),gu(t,n,E)}if(fn||Mr(t,n,E,!1),s=(E&t.childLanes)!==0,fn||s){if(Ga.current!==null)return gu(t,n,E);if(s=Be,s!==null&&(u=ie(s,E),u!==0&&u!==_.retryLane))throw _.retryLane=u,_r(t,u),Zn(s,t,u),Qf;return $h(f)||Ou(),gu(t,n,E)}return $h(f)?(n.flags|=192,n.child=t.child,null):(t=_.treeContext,He=mi(f.nextSibling),yn=n,me=!0,Oa=null,di=!1,t!==null&&gm(n,t),n=nh(n,u.children),n.flags|=134221824,n)}function Pg(t,n,a){t.lanes|=n;var s=t.alternate;s!==null&&(s.lanes|=n),Yl(t.return,n,a)}function zg(t){for(var n=null;t!==null;){var a=t.alternate;a!==null&&iu(a)===null&&(n=t),t=t.sibling}return n}function vu(t,n,a,s,u,f){var _=t.memoizedState;_===null?t.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:s,tail:a,tailMode:u,treeForkCount:f}:(_.isBackwards=n,_.rendering=null,_.renderingStartTime=0,_.last=s,_.tail=a,_.tailMode=u,_.treeForkCount=f)}function ih(t){var n=t.child;for(t.child=null;n!==null;){var a=n.sibling;n.sibling=t.child,t.child=n,n=a}}function ah(t,n,a){var s=n.pendingProps,u=s.revealOrder,f=s.tail;s=s.children;var _=Tn.current;if(n.flags&128)return Fo(n,_),null;var E=(_&2)!==0;if(E?(_=_&1|2,n.flags|=128):_&=1,Fo(n,_),u==="backwards"&&t!==null?(ih(t),pn(t,n,s,a),ih(t)):pn(t,n,s,a),s=me?Do:0,!E&&t!==null&&(t.flags&128)!==0)t:for(t=n.child;t!==null;){if(t.tag===13)t.memoizedState!==null&&Pg(t,a,n);else if(t.tag===19)Pg(t,a,n);else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===n)break t;for(;t.sibling===null;){if(t.return===null||t.return===n)break t;t=t.return}t.sibling.return=t.return,t=t.sibling}switch(u){case"backwards":a=zg(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null,ih(n)),vu(n,!0,u,null,f,s);break;case"unstable_legacy-backwards":for(a=null,u=n.child,n.child=null;u!==null;){if(t=u.alternate,t!==null&&iu(t)===null){n.child=u;break}t=u.sibling,u.sibling=a,a=u,u=t}vu(n,!0,a,null,f,s);break;case"together":vu(n,!1,null,null,void 0,s);break;case"independent":n.memoizedState=null;break;default:a=zg(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null),vu(n,!1,u,a,f,s)}return n.child}function Ig(t,n,a){var s=n.pendingProps;return za(n,n.type,s.value),pn(t,n,s.children,a),n.child}function ca(t,n,a){if(t!==null&&(n.dependencies=t.dependencies),qa|=n.lanes,(a&n.childLanes)===0)if(t!==null){if(Mr(t,n,a,!1),(a&n.childLanes)===0)return null}else return null;if(t!==null&&n.child!==t.child)throw Error(r(153));if(n.child!==null){for(t=n.child,a=aa(t,t.pendingProps),n.child=a,a.return=n;t.sibling!==null;)t=t.sibling,a=a.sibling=aa(t,t.pendingProps),a.return=n;a.sibling=null}return n.child}function rh(t,n){return(t.lanes&n)!==0?!0:(t=t.dependencies,!!(t!==null&&Zl(t)))}function qS(t,n,a){switch(n.tag){case 3:O(n,n.stateNode.containerInfo),za(n,un,t.memoizedState.cache),xr();break;case 27:case 5:ut(n);break;case 4:O(n,n.stateNode.containerInfo);break;case 10:za(n,n.type,n.memoizedProps.value);break;case 31:if(n.memoizedState!==null)return n.flags|=128,Df(n),null;break;case 13:var s=n.memoizedState;if(s!==null){if(s.dehydrated!==null)return Va(n),n.flags|=128,null;s=Mr(t,n,a,!1);var u=n.child.childLanes;return s||(a&u)!==0?Og(t,n,a):(Va(n),t=ca(t,n,a),t!==null?t.sibling:null)}Va(n);break;case 19:if(n.flags&128)return ah(t,n,a);if(u=(t.flags&128)!==0,s=(a&n.childLanes)!==0,s||(Mr(t,n,a,!1),s=(a&n.childLanes)!==0),u){if(s)return ah(t,n,a);n.flags|=128}if(u=n.memoizedState,u!==null&&(u.rendering=null,u.tail=null,u.lastEffect=null),Fo(n,Tn.current),s)break;return null;case 22:return n.lanes=0,wg(t,n,a,n.pendingProps);case 24:za(n,un,t.memoizedState.cache)}return ca(t,n,a)}function Bg(t,n,a){if(t!==null)if(t.memoizedProps!==n.pendingProps)fn=!0;else{if(!rh(t,a)&&(n.flags&128)===0)return fn=!1,qS(t,n,a);fn=(t.flags&131072)!==0}else fn=!1,me&&(n.flags&1048576)!==0&&mm(n,Do,n.index);switch(n.lanes=0,n.tag){case 16:t:{var s=n.pendingProps;if(t=Ar(n.elementType),n.type=t,typeof t=="function")hf(t)?(s=Dr(t,s),n.tag=1,n=Ug(null,n,t,s,a)):(n.tag=0,n=Jf(null,n,t,s,a));else{if(t!=null){var u=t.$$typeof;if(u===Z){n.tag=11,n=Tg(null,n,t,s,a);break t}else if(u===pt){n.tag=14,n=Ag(null,n,t,s,a);break t}else if(u===it){n.tag=10,n.type=t,n=Ig(null,n,a);break t}}throw n=Gt(t)||t,Error(r(306,n,""))}}return n;case 0:return Jf(t,n,n.type,n.pendingProps,a);case 1:return s=n.type,u=Dr(s,n.pendingProps),Ug(t,n,s,u,a);case 3:t:{if(O(n,n.stateNode.containerInfo),t===null)throw Error(r(387));s=n.pendingProps;var f=n.memoizedState;u=f.element,Tf(t,n),Bo(n,s,null,a);var _=n.memoizedState;if(s=_.cache,za(n,un,s),s!==f.cache&&yf(n,[un],a,!0),Io(),s=_.element,f.isDehydrated)if(f={element:s,isDehydrated:!1,cache:_.cache},n.updateQueue.baseState=f,n.memoizedState=f,n.flags&256){n=Ng(t,n,s,a);break t}else if(s!==u){u=ci(Error(r(424)),n),Lo(u),n=Ng(t,n,s,a);break t}else{switch(t=n.stateNode.containerInfo,t.nodeType){case 9:t=t.body;break;default:t=t.nodeName==="HTML"?t.ownerDocument.body:t}for(He=mi(t.firstChild),yn=n,me=!0,Oa=null,di=!0,a=wm(n,null,s,a),n.child=a;a;)a.flags=a.flags&-3|134221824,a=a.sibling}else{if(xr(),s===u){n=ca(t,n,a);break t}pn(t,n,s,a)}n=n.child}return n;case 26:return _s(t,n),t===null?(a=uv(n.type,null,n.pendingProps,null))?n.memoizedState=a:me||(n.stateNode=V0(n.type,n.pendingProps,Oe.current,n)):n.memoizedState=uv(n.type,t.memoizedProps,n.pendingProps,t.memoizedState),null;case 27:return ut(n),t===null&&me&&(s=n.stateNode=rv(n.type,n.pendingProps,Oe.current),yn=n,di=!0,u=He,Qa(n.type)?(ed=u,He=mi(s.firstChild)):He=u),pn(t,n,n.pendingProps.children,a),_s(t,n),t===null&&(n.flags|=4194304),n.child;case 5:return t===null&&me&&((u=s=He)&&(s=GM(s,n.type,n.pendingProps,di),s!==null?(n.stateNode=s,yn=n,He=mi(s.firstChild),di=!1,u=!0):u=!1),u||Pa(n)),ut(n),u=n.type,f=n.pendingProps,_=t!==null?t.memoizedProps:null,s=f.children,Wh(u,f)?s=null:_!==null&&Wh(u,_)&&(n.flags|=32),n.memoizedState!==null&&(u=Nf(t,n,zS,null,null,a),zs._currentValue=u),_s(t,n),pn(t,n,s,a),n.child;case 6:return t===null&&me&&((t=a=He)&&(a=VM(a,n.pendingProps,di),a!==null?(n.stateNode=a,yn=n,He=null,t=!0):t=!1),t||Pa(n)),null;case 13:return Og(t,n,a);case 4:return O(n,n.stateNode.containerInfo),s=n.pendingProps,t===null?n.child=wr(n,null,s,a):pn(t,n,s,a),n.child;case 11:return Tg(t,n,n.type,n.pendingProps,a);case 7:return s=n.pendingProps,_s(t,n),pn(t,n,s,a),n.child;case 8:return pn(t,n,n.pendingProps.children,a),n.child;case 12:return pn(t,n,n.pendingProps.children,a),n.child;case 10:return Ig(t,n,a);case 9:return u=n.type._context,s=n.pendingProps.children,Er(n),u=En(u),s=s(u),n.flags|=1,pn(t,n,s,a),n.child;case 14:return Ag(t,n,n.type,n.pendingProps,a);case 15:return Rg(t,n,n.type,n.pendingProps,a);case 19:return ah(t,n,a);case 31:return XS(t,n,a);case 22:return wg(t,n,a,n.pendingProps);case 24:return Er(n),s=En(un),t===null?(u=Mf(),u===null&&(u=Be,f=xf(),u.pooledCache=f,f.refCount++,f!==null&&(u.pooledCacheLanes|=a),u=f),n.memoizedState={parent:s,cache:u},bf(n),za(n,un,u)):((t.lanes&a)!==0&&(Tf(t,n),Bo(n,null,null,a),Io()),u=t.memoizedState,f=n.memoizedState,u.parent!==s?(u={parent:s,cache:s},n.memoizedState=u,n.lanes===0&&(n.memoizedState=n.updateQueue.baseState=u),za(n,un,s)):(s=f.cache,za(n,un,s),s!==u.cache&&yf(n,[un],a,!0))),pn(t,n,n.pendingProps.children,a),n.child;case 30:return n.stateNode===null&&(n.stateNode={autoName:null,paired:null,clones:null,ref:null}),s=n.pendingProps,s.name!=null&&s.name!=="auto"?n.flags|=t===null?18882560:18874368:me&&Wl(n),t!==null&&t.memoizedProps.name!==s.name?n.flags|=4194816:_s(t,n),pn(t,n,s.children,a),n.child;case 29:throw n.pendingProps}throw Error(r(156,n.tag))}function fa(t){t.flags|=4}function sh(t,n,a,s,u){var f;if((f=(t.mode&32)!==0)&&(f=a===null?dv(n,s):dv(n,s)&&(s.src!==a.src||s.srcSet!==a.srcSet)),f){if(t.flags|=16777216,(u&335544128)===u)if(t.stateNode.complete)t.flags|=8192;else if(y0())t.flags|=8192;else throw Rr=$l,Ef}else t.flags&=-16777217}function Fg(t,n){if(n.type!=="stylesheet"||(n.state.loading&4)!==0)t.flags&=-16777217;else if(t.flags|=16777216,!pv(n))if(y0())t.flags|=8192;else throw Rr=$l,Ef}function _u(t,n){n!==null&&(t.flags|=4),t.flags&16384&&(n=t.tag!==22?gt():536870912,t.lanes|=n,Es|=n)}function jo(t,n){if(!me)switch(t.tailMode){case"visible":break;case"collapsed":for(var a=t.tail,s=null;a!==null;)a.alternate!==null&&(s=a),a=a.sibling;s===null?n||t.tail===null?t.tail=null:t.tail.sibling=null:s.sibling=null;break;default:for(n=t.tail,a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?t.tail=null:a.sibling=null}}function Ge(t){var n=t.alternate!==null&&t.alternate.child===t.child,a=0,s=0;if(n)for(var u=t.child;u!==null;)a|=u.lanes|u.childLanes,s|=u.subtreeFlags&1206910976,s|=u.flags&1206910976,u.return=t,u=u.sibling;else for(u=t.child;u!==null;)a|=u.lanes|u.childLanes,s|=u.subtreeFlags,s|=u.flags,u.return=t,u=u.sibling;return t.subtreeFlags|=s,t.childLanes=a,n}function YS(t,n,a){var s=n.pendingProps;switch(mf(n),n.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Ge(n),null;case 1:return Ge(n),null;case 3:return a=n.stateNode,s=null,t!==null&&(s=t.memoizedState.cache),n.memoizedState.cache!==s&&(n.flags|=2048),oa(un),A(),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),(t===null||t.child===null)&&(fs(n)?fa(n):t===null||t.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,vf())),Ge(n),null;case 26:var u=n.type,f=n.memoizedState;return t===null?(fa(n),f!==null?(Ge(n),Fg(n,f)):(Ge(n),sh(n,u,null,s,a))):f?f!==t.memoizedState?(fa(n),Ge(n),Fg(n,f)):(Ge(n),n.flags&=-16777217):(t=t.memoizedProps,t!==s&&fa(n),Ge(n),sh(n,u,t,s,a)),null;case 27:if(wt(n),a=Oe.current,u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==s&&fa(n);else{if(!s){if(n.stateNode===null)throw Error(r(166));return Ge(n),n.subtreeFlags&=-33554433,null}t=Qt.current,fs(n)?vm(n):(t=rv(u,s,a),n.stateNode=t,fa(n))}return Ge(n),n.subtreeFlags&=-33554433,null;case 5:if(wt(n),u=n.type,t!==null&&n.stateNode!=null)t.memoizedProps!==s&&fa(n);else{if(!s){if(n.stateNode===null)throw Error(r(166));return Ge(n),n.subtreeFlags&=-33554433,null}if(f=Qt.current,fs(n))vm(n);else{var _=el(Oe.current);switch(f){case 1:f=_.createElementNS("http://www.w3.org/2000/svg",u);break;case 2:f=_.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;default:switch(u){case"svg":f=_.createElementNS("http://www.w3.org/2000/svg",u);break;case"math":f=_.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;case"script":f=_.createElement("div"),f.innerHTML="<script><\/script>",f=f.removeChild(f.firstChild);break;case"select":f=typeof s.is=="string"?_.createElement("select",{is:s.is}):_.createElement("select"),s.multiple?f.multiple=!0:s.size&&(f.size=s.size);break;default:f=typeof s.is=="string"?_.createElement(u,{is:s.is}):_.createElement(u)}}f[Ce]=n,f[We]=s;t:for(_=n.child;_!==null;){if(_.tag===5||_.tag===6)f.appendChild(_.stateNode);else if(_.tag!==4&&_.tag!==27&&_.child!==null){_.child.return=_,_=_.child;continue}if(_===n)break t;for(;_.sibling===null;){if(_.return===null||_.return===n)break t;_=_.return}_.sibling.return=_.return,_=_.sibling}n.stateNode=f;t:switch(Rn(f,u,s),u){case"button":case"input":case"select":case"textarea":s=!!s.autoFocus;break t;case"img":s=!0;break t;default:s=!1}s&&fa(n)}}return Ge(n),n.subtreeFlags&=-33554433,sh(n,n.type,t===null?null:t.memoizedProps,n.pendingProps,a),null;case 6:if(t&&n.stateNode!=null)t.memoizedProps!==s&&fa(n);else{if(typeof s!="string"&&n.stateNode===null)throw Error(r(166));if(t=Oe.current,fs(n)){if(t=n.stateNode,a=n.memoizedProps,s=null,u=yn,u!==null)switch(u.tag){case 27:case 5:s=u.memoizedProps}t[Ce]=n,t=!!(t.nodeValue===a||s!==null&&s.suppressHydrationWarning===!0||B0(t.nodeValue,a)),t||Pa(n,!0)}else t=el(t).createTextNode(s),t[Ce]=n,n.stateNode=t}return Ge(n),null;case 31:if(a=n.memoizedState,t===null||t.memoizedState!==null){if(s=fs(n),a!==null){if(t===null){if(!s)throw Error(r(318));if(t=n.memoizedState,t=t!==null?t.dehydrated:null,!t)throw Error(r(557));t[Ce]=n}else xr(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;Ge(n),t=!1}else a=vf(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=a),t=!0;if(!t)return n.flags&256?($n(n),n):($n(n),null);if((n.flags&128)!==0)throw Error(r(558))}return Ge(n),null;case 13:if(s=n.memoizedState,t===null||t.memoizedState!==null&&t.memoizedState.dehydrated!==null){if(u=fs(n),s!==null&&s.dehydrated!==null){if(t===null){if(!u)throw Error(r(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(r(317));u[Ce]=n}else xr(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;Ge(n),u=!1}else u=vf(),t!==null&&t.memoizedState!==null&&(t.memoizedState.hydrationErrors=u),u=!0;if(!u)return n.flags&256?($n(n),n):($n(n),null)}return $n(n),(n.flags&128)!==0?(n.lanes=a,n):(a=s!==null,t=t!==null&&t.memoizedState!==null,a&&(s=n.child,u=null,s.alternate!==null&&s.alternate.memoizedState!==null&&s.alternate.memoizedState.cachePool!==null&&(u=s.alternate.memoizedState.cachePool.pool),f=null,s.memoizedState!==null&&s.memoizedState.cachePool!==null&&(f=s.memoizedState.cachePool.pool),f!==u&&(s.flags|=2048)),a!==t&&a&&(n.child.flags|=8192),_u(n,n.updateQueue),Ge(n),null);case 4:return A(),t===null&&Gh(n.stateNode.containerInfo),n.flags|=67108864,Ge(n),null;case 10:return oa(n.type),Ge(n),null;case 19:if(Lf(n),s=n.memoizedState,s===null)return Ge(n),null;if(u=(n.flags&128)!==0,f=s.rendering,f===null)if(u)jo(s,!1);else{if(an!==0||t!==null&&(t.flags&128)!==0)for(t=n.child;t!==null;){if(f=iu(t),f!==null){for(n.flags|=128,jo(s,!1),t=f.updateQueue,n.updateQueue=t,_u(n,t),n.subtreeFlags=0,t=a,a=n.child;a!==null;)hm(a,t),a=a.sibling;return Fo(n,Tn.current&1|2),me&&ra(n,s.treeForkCount),n.child}t=t.sibling}s.tail!==null&&k()>Du&&(n.flags|=128,u=!0,jo(s,!1),n.lanes=4194304)}else{if(!u)if(t=iu(f),t!==null){if(n.flags|=128,u=!0,t=t.updateQueue,n.updateQueue=t,_u(n,t),jo(s,!0),s.tail===null&&s.tailMode!=="collapsed"&&s.tailMode!=="visible"&&!f.alternate&&!me)return Ge(n),null}else 2*k()-s.renderingStartTime>Du&&a!==536870912&&(n.flags|=128,u=!0,jo(s,!1),n.lanes=4194304);s.isBackwards?(f.sibling=n.child,n.child=f):(t=s.last,t!==null?t.sibling=f:n.child=f,s.last=f)}if(s.tail!==null){t=s.tail;t:{for(a=t;a!==null;){if(a.alternate!==null){a=!1;break t}a=a.sibling}a=!0}return s.rendering=t,s.tail=t.sibling,s.renderingStartTime=k(),t.sibling=null,f=Tn.current,f=u?f&1|2:f&1,s.tailMode==="visible"||s.tailMode==="collapsed"||!a||me?Fo(n,f):(a=f,kt(bn,n),kt(Tn,a),Ln===null&&(Ln=n)),me&&ra(n,s.treeForkCount),t}return Ge(n),null;case 22:case 23:return $n(n),Cf(),s=n.memoizedState!==null,t!==null?t.memoizedState!==null!==s&&(n.flags|=8192):s&&(n.flags|=8192),s?(a&536870912)!==0&&(n.flags&128)===0&&(Ge(n),n.subtreeFlags&6&&(n.flags|=8192)):Ge(n),a=n.updateQueue,a!==null&&_u(n,a.retryQueue),a=null,t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),s=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(s=n.memoizedState.cachePool.pool),s!==a&&(n.flags|=2048),t!==null&&se(Tr),null;case 24:return a=null,t!==null&&(a=t.memoizedState.cache),n.memoizedState.cache!==a&&(n.flags|=2048),oa(un),Ge(n),null;case 25:return null;case 30:return n.flags|=33554432,Ge(n),null}throw Error(r(156,n.tag))}function ZS(t,n){switch(mf(n),n.tag){case 1:return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 3:return oa(un),A(),t=n.flags,(t&65536)!==0&&(t&128)===0?(n.flags=t&-65537|128,n):null;case 26:case 27:case 5:return wt(n),null;case 31:if(n.memoizedState!==null){if($n(n),n.alternate===null)throw Error(r(340));xr()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 13:if($n(n),t=n.memoizedState,t!==null&&t.dehydrated!==null){if(n.alternate===null)throw Error(r(340));xr()}return t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 19:return Lf(n),t=n.flags,t&65536?(n.flags=t&-65537|128,t=n.memoizedState,t!==null&&(t.rendering=null,t.tail=null),n.flags|=4,n):null;case 4:return A(),null;case 10:return oa(n.type),null;case 22:case 23:return $n(n),Cf(),t!==null&&se(Tr),t=n.flags,t&65536?(n.flags=t&-65537|128,n):null;case 24:return oa(un),null;case 25:return null;default:return null}}function Hg(t,n){switch(mf(n),n.tag){case 3:oa(un),A();break;case 26:case 27:case 5:wt(n);break;case 4:A();break;case 31:n.memoizedState!==null&&$n(n);break;case 13:$n(n);break;case 19:Lf(n);break;case 10:oa(n.type);break;case 22:case 23:$n(n),Cf(),t!==null&&se(Tr);break;case 24:oa(un)}}function Xo(t,n){try{var a=n.updateQueue,s=a!==null?a.lastEffect:null;if(s!==null){var u=s.next;a=u;do{if((a.tag&t)===t){s=void 0;var f=a.create,_=a.inst;s=f(),_.destroy=s}a=a.next}while(a!==u)}}catch(E){Ue(n,n.return,E)}}function ja(t,n,a){try{var s=n.updateQueue,u=s!==null?s.lastEffect:null;if(u!==null){var f=u.next;s=f;do{if((s.tag&t)===t){var _=s.inst,E=_.destroy;if(E!==void 0){_.destroy=void 0,u=n;var P=a,q=E;try{q()}catch(rt){Ue(u,P,rt)}}}s=s.next}while(s!==f)}}catch(rt){Ue(n,n.return,rt)}}function Gg(t){var n=t.updateQueue;if(n!==null){var a=t.stateNode;try{Dm(n,a)}catch(s){Ue(t,t.return,s)}}}function Vg(t,n,a){a.props=Dr(t.type,t.memoizedProps),a.state=t.memoizedState;try{a.componentWillUnmount()}catch(s){Ue(t,n,s)}}function Hi(t,n){try{var a=t.ref;if(a!==null){switch(t.tag){case 26:case 27:case 5:var s=t.stateNode;break;case 30:var u=t.stateNode,f=na(t.memoizedProps,u);(u.ref===null||u.ref.name!==f)&&(u.ref=Z0(f)),s=u.ref;break;case 7:if(t.stateNode===null){var _=new ai(t);m(t.child,!1,FM,_,void 0,void 0),t.stateNode=_}s=t.stateNode;break;default:s=t.stateNode}typeof a=="function"?t.refCleanup=a(s):a.current=s}}catch(E){Ue(t,n,E)}}function An(t,n){var a=t.ref,s=t.refCleanup;if(a!==null)if(typeof s=="function")try{s()}catch(u){Ue(t,n,u)}finally{t.refCleanup=null,t=t.alternate,t!=null&&(t.refCleanup=null)}else if(typeof a=="function")try{a(null)}catch(u){Ue(t,n,u)}else a.current=null}function yu(t,n){if((t.tag===5||t.tag===27||t.tag===6)&&t.alternate===null&&n!==null)for(var a=0;a<n.length;a++)ev(t.stateNode,n[a])}function kg(t){for(var n=t.return;n!==null&&(lh(n)&&ev(t.stateNode,n.stateNode),!oh(n));)n=n.return}function Wo(t){for(var n=t.return;n!==null&&(lh(n)&&HM(t.stateNode,n.stateNode),!oh(n));)n=n.return}function oh(t){return t.tag===5||t.tag===3||t.tag===27}function lh(t){return t&&t.tag===7&&t.stateNode!==null}function uh(t){var n=t.type,a=t.memoizedProps,s=t.stateNode;try{t:switch(n){case"button":case"input":case"select":case"textarea":a.autoFocus&&s.focus();break t;case"img":a.src?s.src=a.src:a.srcSet&&(s.srcset=a.srcSet)}}catch(u){Ue(t,t.return,u)}}function ch(t,n,a){try{var s=t.stateNode;SM(s,t.type,a,n),s[We]=n}catch(u){Ue(t,t.return,u)}}function jg(t){return t.tag===5||t.tag===3||t.tag===26||t.tag===27&&Qa(t.type)||t.tag===4}function fh(t){t:for(;;){for(;t.sibling===null;){if(t.return===null||jg(t.return))return null;t=t.return}for(t.sibling.return=t.return,t=t.sibling;t.tag!==5&&t.tag!==6&&t.tag!==18;){if(t.tag===27&&Qa(t.type)||t.flags&2||t.child===null||t.tag===4)continue t;t.child.return=t,t=t.child}if(!(t.flags&2))return t.stateNode}}function hh(t,n,a,s){var u=t.tag;if(u===5||u===6)u=t.stateNode,n?(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(u,n):(n=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,n.appendChild(u),a=a._reactRootContainer,a!=null||n.onclick!==null||(n.onclick=Ii)),yu(t,s),be=!0;else if(u!==4&&(u===27&&(yu(t,s),s=null,Qa(t.type)&&(a=t.stateNode,n=null)),t=t.child,t!==null))for(hh(t,n,a,s),t=t.sibling;t!==null;)hh(t,n,a,s),t=t.sibling}function xu(t,n,a,s){var u=t.tag;if(u===5||u===6)u=t.stateNode,n?a.insertBefore(u,n):a.appendChild(u),yu(t,s),be=!0;else if(u!==4&&(u===27&&(yu(t,s),s=null,Qa(t.type)&&(a=t.stateNode)),t=t.child,t!==null))for(xu(t,n,a,s),t=t.sibling;t!==null;)xu(t,n,a,s),t=t.sibling}function Xg(t){var n=t.stateNode,a=t.memoizedProps;try{for(var s=t.type,u=n.attributes;u.length;)n.removeAttributeNode(u[0]);Rn(n,s,a),n[Ce]=t,n[We]=a}catch(f){Ue(t,t.return,f)}}var Su=!1,ti=null;function Wg(t){(t.tag===30||(t.subtreeFlags&33554432)!==0)&&(Su=!0)}var Gi=null;function qg(){var t=Gi;return Gi=null,t}var Wn=0;function ys(t,n,a,s,u){return Wn=0,Yg(t.child,n,a,s,u)}function Yg(t,n,a,s,u){for(var f=!1;t!==null;){if(t.tag===5){var _=t.stateNode;if(s!==null){var E=Zh(_);s.push(E),E.view&&(f=!0)}else f||Zh(_).view&&(f=!0);Su=!0,q0(_,Wn===0?n:n+"_"+Wn,a),Wn++}else(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&u||Yg(t.child,n,a,s,u)&&(f=!0));t=t.sibling}return f}function Vi(t,n){for(;t!==null;)t.tag===5?Y0(t.stateNode,t.memoizedProps):(t.tag!==22||t.memoizedState===null)&&(t.tag===30&&n||Vi(t.child,n)),t=t.sibling}function Mu(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if((t.tag!==22||t.memoizedState===null)&&(Mu(t),t.tag===30&&(t.flags&18874368)!==0&&t.stateNode.paired)){var n=t.memoizedProps;if(n.name==null||n.name==="auto")throw Error(r(544));var a=n.name;n=ia(n.default,n.share),n!=="none"&&(ys(t,a,n,null,!1)||Vi(t.child,!1))}t=t.sibling}}function dh(t,n){if(t.tag===30){var a=t.stateNode,s=t.memoizedProps,u=na(s,a),f=ia(s.default,a.paired?s.share:s.enter);f!=="none"?ys(t,u,f,null,!1)?(Mu(t),a.paired||n||Rs(t,s.onEnter)):Vi(t.child,!1):Mu(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)dh(t,n),t=t.sibling;else Mu(t)}function ph(t){if(ti!==null&&ti.size!==0){var n=ti;if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var a=t.memoizedProps,s=a.name;if(s!=null&&s!=="auto"){var u=n.get(s);if(u!==void 0){var f=ia(a.default,a.share);if(f!=="none"&&(ys(t,s,f,null,!1)?(f=t.stateNode,u.paired=f,f.paired=u,Rs(t,a.onShare)):Vi(t.child,!1)),n.delete(s),n.size===0)break}}}ph(t)}t=t.sibling}}}function mh(t){if(t.tag===30){var n=t.memoizedProps,a=na(n,t.stateNode),s=ti!==null?ti.get(a):void 0,u=ia(n.default,s!==void 0?n.share:n.exit);u!=="none"&&(ys(t,a,u,null,!1)?s!==void 0?(u=t.stateNode,s.paired=u,u.paired=s,ti.delete(a),Rs(t,n.onShare)):Rs(t,n.onExit):Vi(t.child,!1)),ti!==null&&ph(t)}else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)mh(t),t=t.sibling;else ti!==null&&ph(t)}function Zg(t){for(t=t.child;t!==null;){if(t.tag===30){var n=t.memoizedProps,a=na(n,t.stateNode);n=ia(n.default,n.update),t.flags&=-5,n!=="none"&&ys(t,a,n,t.memoizedState=[],!1)}else(t.subtreeFlags&33554432)!==0&&Zg(t);t=t.sibling}}function gh(t){if((t.subtreeFlags&18874368)!==0)for(t=t.child;t!==null;){if(t.tag!==22||t.memoizedState===null){if(t.tag===30&&(t.flags&18874368)!==0){var n=t.stateNode;n.paired!==null&&(n.paired=null,Vi(t.child,!1))}gh(t)}t=t.sibling}}function Eu(t){if(t.tag===30)t.stateNode.paired=null,Vi(t.child,!1),gh(t);else if((t.subtreeFlags&33554432)!==0)for(t=t.child;t!==null;)Eu(t),t=t.sibling;else gh(t)}function Kg(t){for(t=t.child;t!==null;)t.tag===30?Vi(t.child,!1):(t.subtreeFlags&33554432)!==0&&Kg(t),t=t.sibling}function vh(t,n,a,s,u,f,_){for(var E=!1;n!==null;){if(n.tag===5){var P=n.stateNode;if(f!==null&&Wn<f.length){var q=f[Wn],rt=Zh(P);(q.view||rt.view)&&(E=!0);var yt;if(yt=(t.flags&4)===0)if(rt.clip)yt=!0;else{yt=q.rect;var j=rt.rect;yt=yt.y!==j.y||yt.x!==j.x||yt.height!==j.height||yt.width!==j.width}yt&&(t.flags|=4),rt.abs?rt=!q.abs:(q=q.rect,rt=rt.rect,rt=q.height!==rt.height||q.width!==rt.width),rt&&(t.flags|=32)}else t.flags|=32;(t.flags&4)!==0&&q0(P,Wn===0?a:a+"_"+Wn,u),E&&(t.flags&4)!==0||(Gi===null&&(Gi=[]),Gi.push(P,Wn===0?s:s+"_"+Wn,n.memoizedProps)),Wn++}else(n.tag!==22||n.memoizedState===null)&&(n.tag===30&&_?t.flags|=n.flags&32:vh(t,n.child,a,s,u,f,_)&&(E=!0));n=n.sibling}return E}function Qg(t,n){for(t=t.child;t!==null;){if(t.tag===30){var a=t.memoizedProps,s=t.stateNode,u=na(a,s),f=ia(a.default,a.update),_;_=t.memoizedState,t.memoizedState=null,s=t;var E=t.child;Wn=0,u=vh(s,E,u,u,f,_,!1),(t.flags&4)!==0&&u&&Rs(t,a.onUpdate)}else(t.subtreeFlags&33554432)!==0&&Qg(t);t=t.sibling}}var xn=!1,De=!1,ki=!1,_h=!1,Jg=typeof WeakSet=="function"?WeakSet:Set,Sn=null,ji=!1,qo=!1,bu=!1,yh=!1;function KS(t,n,a){if(t=t.containerInfo,jh=Is,t=nm(t),rf(t)){if("selectionStart"in t)var s={start:t.selectionStart,end:t.selectionEnd};else t:{s=(s=t.ownerDocument)&&s.defaultView||window;var u=s.getSelection&&s.getSelection();if(u&&u.rangeCount!==0){s=u.anchorNode;var f=u.anchorOffset,_=u.focusNode;u=u.focusOffset;try{s.nodeType,_.nodeType}catch{s=null;break t}var E=0,P=-1,q=-1,rt=0,yt=0,j=t,nt=null;e:for(;;){for(var Ot;j!==s||f!==0&&j.nodeType!==3||(P=E+f),j!==_||u!==0&&j.nodeType!==3||(q=E+u),j.nodeType===3&&(E+=j.nodeValue.length),(Ot=j.firstChild)!==null;)nt=j,j=Ot;for(;;){if(j===t)break e;if(nt===s&&++rt===f&&(P=E),nt===_&&++yt===u&&(q=E),(Ot=j.nextSibling)!==null)break;j=nt,nt=j.parentNode}j=Ot}s=P===-1||q===-1?null:{start:P,end:q}}else s=null}s=s||{start:0,end:0}}else s=null;for(Xh={focusedElem:t,selectionRange:s},Is=!1,a=(a&335544064)===a,Sn=n,n=a?9270:1024;Sn!==null;){if(t=Sn,a&&(s=t.deletions,s!==null))for(f=0;f<s.length;f++)a&&mh(s[f]);if(t.alternate===null&&(t.flags&2)!==0)a&&Wg(t),Tu(a);else{if(t.tag===22){if(s=t.alternate,t.memoizedState!==null){s!==null&&s.memoizedState===null&&a&&mh(s),Tu(a);continue}else if(s!==null&&s.memoizedState!==null){a&&Wg(t),Tu(a);continue}}s=t.child,(t.subtreeFlags&n)!==0&&s!==null?(s.return=t,Sn=s):(a&&Zg(t),Tu(a))}}ti=null}function Tu(t){for(;Sn!==null;){var n=Sn,a=t,s=n.alternate,u=n.flags;switch(n.tag){case 0:case 11:case 15:break;case 1:if((u&1024)!==0&&s!==null){a=void 0,u=s.memoizedProps,s=s.memoizedState;var f=n.stateNode;try{var _=Dr(n.type,u);a=f.getSnapshotBeforeUpdate(_,s),f.__reactInternalSnapshotBeforeUpdate=a}catch(E){Ue(n,n.return,E)}}break;case 3:if((u&1024)!==0){if(s=n.stateNode.containerInfo,a=s.nodeType,a===9)Jh(s);else if(a===1)switch(s.nodeName){case"HEAD":case"HTML":case"BODY":Jh(s);break;default:s.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:a&&s!==null&&(a=na(s.memoizedProps,s.stateNode),u=n.memoizedProps,u=ia(u.default,u.update),u!=="none"&&ys(s,a,u,s.memoizedState=[],!0));break;default:if((u&1024)!==0)throw Error(r(163))}if(s=n.sibling,s!==null){s.return=n.return,Sn=s;break}Sn=n.return}}function $g(t,n,a){var s=a.flags;switch(a.tag){case 0:case 11:case 15:Xi(t,a),s&4&&Xo(5,a);break;case 1:if(Xi(t,a),s&4)if(t=a.stateNode,n===null)try{t.componentDidMount()}catch(_){Ue(a,a.return,_)}else{var u=Dr(a.type,n.memoizedProps);n=n.memoizedState;try{t.componentDidUpdate(u,n,t.__reactInternalSnapshotBeforeUpdate)}catch(_){Ue(a,a.return,_)}}s&64&&Gg(a),s&512&&Hi(a,a.return);break;case 3:if(Xi(t,a),s&64&&(t=a.updateQueue,t!==null)){if(n=null,a.child!==null)switch(a.child.tag){case 27:case 5:n=a.child.stateNode;break;case 1:n=a.child.stateNode}try{Dm(t,n)}catch(_){Ue(a,a.return,_)}}break;case 27:n===null&&s&4&&Xg(a);case 26:case 5:Xi(t,a),n===null&&s&4&&uh(a),s&512&&Hi(a,a.return);break;case 12:Xi(t,a);break;case 31:Xi(t,a),s&4&&i0(t,a);break;case 13:Xi(t,a),s&4&&a0(t,a),s&64&&(t=a.memoizedState,t!==null&&(t=t.dehydrated,t!==null&&(a=lM.bind(null,a),kM(t,a))));break;case 22:if(s=a.memoizedState!==null||xn,!s){var f=n!==null&&n.memoizedState!==null||De;n=xn,u=De,xn=s,(De=f)&&!u?(s=2,(a.subtreeFlags&8772)!==0&&(s|=1),Ai(t,a,s)):Xi(t,a),xn=n,De=u}break;case 30:Xi(t,a),s&512&&Hi(a,a.return);break;case 7:s&512&&Hi(a,a.return);default:Xi(t,a)}}function xh(t,n){for(t=t.child;t!==null;)t0(t,n),t=t.sibling}function t0(t,n){switch(t.tag){case 5:case 26:try{var a=t.stateNode;if(n){var s=a.style;typeof s.setProperty=="function"?s.setProperty("display","none","important"):s.display="none"}else{var u=t.stateNode,f=t.memoizedProps.style,_=f!=null&&f.hasOwnProperty("display")?f.display:null;u.style.display=_==null||typeof _=="boolean"?"":(""+_).trim()}}catch(P){Ue(t,t.return,P)}Sh(t,n);break;case 6:try{t.stateNode.nodeValue=n?"":t.memoizedProps,be=!0}catch(P){Ue(t,t.return,P)}break;case 18:try{var E=t.stateNode;n?W0(E,!0):W0(t.stateNode,!1)}catch(P){Ue(t,t.return,P)}break;case 22:case 23:t.memoizedState===null&&xh(t,n);break;default:xh(t,n)}}function Sh(t,n){if(t.subtreeFlags&67108864)for(t=t.child;t!==null;){t:{var a=t,s=n;switch(a.tag){case 4:t0(a,s);break t;case 22:a.memoizedState===null&&Sh(a,s);break t;default:Sh(a,s)}}t=t.sibling}}function e0(t){var n=t.alternate;n!==null&&(t.alternate=null,e0(n)),t.child=null,t.deletions=null,t.sibling=null,t.tag===5&&(n=t.stateNode,n!==null&&Da(n)),t.stateNode=null,t.return=null,t.dependencies=null,t.memoizedProps=null,t.memoizedState=null,t.pendingProps=null,t.stateNode=null,t.updateQueue=null}var qe=null,qn=!1;function bi(t,n,a){for(a=a.child;a!==null;)n0(t,n,a),a=a.sibling}function n0(t,n,a){if(je&&typeof je.onCommitFiberUnmount=="function")try{je.onCommitFiberUnmount(Ae,a)}catch{}switch(a.tag){case 26:De||An(a,n),bi(t,n,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&!De&&(a=a.stateNode,a.parentNode.removeChild(a));break;case 27:De||An(a,n),Wo(a);var s=qe,u=qn;Qa(a.type)&&(qe=a.stateNode,qn=!1),bi(t,n,a),sv(a.stateNode,a.type,a.memoizedProps),qe=s,qn=u;break;case 5:De||An(a,n),Wo(a);case 6:if(a.tag===6&&Wo(a),s=qe,u=qn,qe=null,bi(t,n,a),qe=s,qn=u,qe!==null)if(qn)try{(qe.nodeType===9?qe.body:qe.nodeName==="HTML"?qe.ownerDocument.body:qe).removeChild(a.stateNode),be=!0}catch(f){Ue(a,n,f)}else try{qe.removeChild(a.stateNode),be=!0}catch(f){Ue(a,n,f)}break;case 18:qe!==null&&(qn?(t=qe,X0(t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,a.stateNode),Bs(t)):X0(qe,a.stateNode));break;case 4:s=qe,u=qn,qe=a.stateNode.containerInfo,qn=!0,bi(t,n,a),qe=s,qn=u;break;case 0:case 11:case 14:case 15:ja(2,a,n),De||ja(4,a,n),bi(t,n,a);break;case 1:De||(An(a,n),s=a.stateNode,typeof s.componentWillUnmount=="function"&&Vg(a,n,s)),bi(t,n,a);break;case 21:bi(t,n,a);break;case 22:De=(s=De)||a.memoizedState!==null,bi(t,n,a),De=s;break;case 30:An(a,n),bi(t,n,a);break;case 7:De||An(a,n),bi(t,n,a);break;default:bi(t,n,a)}}function i0(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null))){t=t.dehydrated;try{Bs(t)}catch(a){Ue(n,n.return,a)}}}function a0(t,n){if(n.memoizedState===null&&(t=n.alternate,t!==null&&(t=t.memoizedState,t!==null&&(t=t.dehydrated,t!==null))))try{Bs(t)}catch(a){Ue(n,n.return,a)}}function QS(t){switch(t.tag){case 31:case 13:case 19:var n=t.stateNode;return n===null&&(n=t.stateNode=new Jg),n;case 22:return t=t.stateNode,n=t._retryCache,n===null&&(n=t._retryCache=new Jg),n;default:throw Error(r(435,t.tag))}}function Au(t,n){var a=QS(t);n.forEach(function(s){if(!a.has(s)){a.add(s);var u=uM.bind(null,t,s);s.then(u,u)}})}function Fn(t,n,a){var s=n.deletions;if(s!==null)for(var u=0;u<s.length;u++){var f=s[u],_=t,E=n,P=E;t:for(;P!==null;){switch(P.tag){case 27:if(Qa(P.type)){qe=P.stateNode,qn=!1;break t}break;case 5:qe=P.stateNode,qn=!1;break t;case 3:case 4:qe=P.stateNode.containerInfo,qn=!0;break t}P=P.return}if(qe===null)throw Error(r(160));n0(_,E,f),qe=null,qn=!1,_=f.alternate,_!==null&&(_.return=null),f.return=null}if(n.subtreeFlags&13886)for(n=n.child;n!==null;)r0(n,t,a),n=n.sibling}var Ti=null;function r0(t,n,a){var s=t.alternate,u=t.flags;switch(t.tag){case 0:case 11:case 14:case 15:if(u&4&&(s=t.updateQueue,s=s!==null?s.events:null,s!==null))for(var f=0;f<s.length;f++){var _=s[f];_.ref.impl=_.nextImpl}Fn(n,t,a),Hn(t),u&4&&(ja(3,t,t.return),Xo(3,t),ja(5,t,t.return));break;case 1:Fn(n,t,a),Hn(t),u&512&&(De||s===null||An(s,s.return)),u&64&&xn&&(t=t.updateQueue,t!==null&&(n=t.callbacks,n!==null&&(a=t.shared.hiddenCallbacks,t.shared.hiddenCallbacks=a===null?n:a.concat(n))));break;case 26:if(f=Ti,Fn(n,t,a),Hn(t),u&512&&(De||s===null||An(s,s.return)),u&4)if(u=s!==null?s.memoizedState:null,a=t.memoizedState,s===null)if(a===null)if(t.stateNode===null)if(xn)t.stateNode=V0(t.type,t.memoizedProps,n.containerInfo,t);else{t:{n=t.type,a=t.memoizedProps,u=f.ownerDocument||f;e:switch(n){case"title":s=u.getElementsByTagName("title")[0],(!s||s[Ca]||s[Ce]||s.namespaceURI==="http://www.w3.org/2000/svg"||s.hasAttribute("itemprop"))&&(s=u.createElement(n),u.head.insertBefore(s,u.querySelector("head > title"))),Rn(s,n,a),s[Ce]=t,en(s),n=s;break t;case"link":if(f=hv("link","href",u).get(n+(a.href||""))){for(_=0;_<f.length;_++)if(s=f[_],s.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&s.getAttribute("rel")===(a.rel==null?null:a.rel)&&s.getAttribute("title")===(a.title==null?null:a.title)&&s.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){f.splice(_,1);break e}}s=u.createElement(n),Rn(s,n,a),u.head.appendChild(s);break;case"meta":if(f=hv("meta","content",u).get(n+(a.content||""))){for(_=0;_<f.length;_++)if(s=f[_],s.getAttribute("content")===(a.content==null?null:""+a.content)&&s.getAttribute("name")===(a.name==null?null:a.name)&&s.getAttribute("property")===(a.property==null?null:a.property)&&s.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&s.getAttribute("charset")===(a.charSet==null?null:a.charSet)){f.splice(_,1);break e}}s=u.createElement(n),Rn(s,n,a),u.head.appendChild(s);break;default:throw Error(r(468,n))}s[Ce]=t,en(s),n=s}t.stateNode=n}else xn||rd(f,t.type,t.stateNode);else t.stateNode=fv(f,a,t.memoizedProps);else u!==a?(u===null?(n=s.stateNode,n===null||De||n.parentNode.removeChild(n)):u.count--,a===null?xn||rd(f,t.type,t.stateNode):fv(f,a,t.memoizedProps)):a===null&&t.stateNode!==null&&ch(t,t.memoizedProps,s.memoizedProps);break;case 27:Fn(n,t,a),Hn(t),u&512&&(De||s===null||An(s,s.return)),s!==null&&u&4&&ch(t,t.memoizedProps,s.memoizedProps);break;case 5:if(f=ki,ki=!1,Fn(n,t,a),ki=f,Hn(t),u&512&&(De||s===null||An(s,s.return)),t.flags&32){n=t.stateNode;try{es(n,""),be=!0}catch(rt){Ue(t,t.return,rt)}}u&4&&t.stateNode!=null&&(n=t.memoizedProps,ch(t,n,s!==null?s.memoizedProps:n)),u&1024&&(_h=!0);break;case 6:if(Fn(n,t,a),Hn(t),u&4){if(t.stateNode===null)throw Error(r(162));n=t.memoizedProps,a=t.stateNode;try{a.nodeValue=n,be=!0}catch(rt){Ue(t,t.return,rt)}}break;case 3:if(be=!1,Gu=null,f=Ti,Ti=nl(n.containerInfo),Fn(n,t,a),Ti=f,Hn(t),u&4&&s!==null&&s.memoizedState.isDehydrated)try{Bs(n.containerInfo)}catch(rt){Ue(t,t.return,rt)}_h&&(_h=!1,s0(t)),be=!1;break;case 4:u=ki,ki=xn,s=Ap(),f=Ti,Ti=nl(t.stateNode.containerInfo),Fn(n,t,a),Hn(t),Ti=f,be&&qo&&(bu=!0),be=s,ki=u;break;case 12:Fn(n,t,a),Hn(t);break;case 31:Fn(n,t,a),Hn(t),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Au(t,n)));break;case 13:Fn(n,t,a),Hn(t),t.child.flags&8192&&t.memoizedState!==null!=(s!==null&&s.memoizedState!==null)&&(Cu=k()),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Au(t,n)));break;case 22:f=t.memoizedState!==null,_=s!==null&&s.memoizedState!==null;var E=xn,P=De,q=ki;xn=E||f,ki=q||f,De=P||_,Fn(n,t,a),De=P,ki=q,xn=E,Hn(t),u&8192&&(n=t.stateNode,n._visibility=f?n._visibility&-2:n._visibility|1,!f||s===null||_||xn||De||(n=_||De,a=xn,s=De,xn=f||xn,De=n,Xa(t,2),xn=a,De=s),!f&&ki||xh(t,f)),u&4&&(n=t.updateQueue,n!==null&&(a=n.retryQueue,a!==null&&(n.retryQueue=null,Au(t,a))));break;case 19:Fn(n,t,a),Hn(t),u&4&&(n=t.updateQueue,n!==null&&(t.updateQueue=null,Au(t,n)));break;case 30:u&512&&(De||s===null||An(s,s.return)),u=Ap(),f=qo,_=(a&335544064)===a,E=t.memoizedProps,qo=_&&ia(E.default,E.update)!=="none",Fn(n,t,a),Hn(t),_&&s!==null&&be&&(t.flags|=4),qo=f,be=u;break;case 21:break;case 7:u&512&&(De||s===null||An(s,s.return)),s&&s.stateNode!==null&&(s.stateNode._fragmentFiber=t);default:Fn(n,t,a),Hn(t)}}function Hn(t){var n=t.flags;if(n&2){try{for(var a,s=t.return;s!==null;){if(jg(s)){a=s;break}s=s.return}s=null;for(var u=t.return;u!==null;){if(lh(u)){var f=u.stateNode;s===null?s=[f]:s.push(f)}if(oh(u))break;u=u.return}var _=s;if(a==null)throw Error(r(160));switch(a.tag){case 27:var E=a.stateNode,P=fh(t);xu(t,P,E,_);break;case 5:var q=a.stateNode;a.flags&32&&(es(q,""),a.flags&=-33);var rt=fh(t);xu(t,rt,q,_);break;case 3:case 4:var yt=a.stateNode.containerInfo,j=fh(t);hh(t,j,yt,_);break;default:throw Error(r(161))}}catch(nt){Ue(t,t.return,nt)}t.flags&=-3}n&4096&&(t.flags&=-4097)}function s0(t){if(t.subtreeFlags&1024)for(t=t.child;t!==null;){var n=t;s0(n),n.tag===5&&n.flags&1024&&(n=n.stateNode,Is=!0,n.reset(),Is=!1),t=t.sibling}}function xs(t,n){if(n.subtreeFlags&9270)for(n=n.child;n!==null;)o0(n,t),n=n.sibling;else Qg(n)}function o0(t,n){var a=t.alternate;if(a===null)dh(t,!1);else switch(t.tag){case 3:if(yh=ji=!1,qg(),xs(n,t),!ji&&!bu){if(t=Gi,t!==null)for(var s=0;s<t.length;s+=3){a=t[s];var u=t[s+1];Y0(a,t[s+2]),a=a.ownerDocument.documentElement,a!==null&&a.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+u+")"})}t=n.containerInfo,t=t.nodeType===9?t.documentElement:t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName===""&&(t.style.viewTransitionName="none",t.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),t.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),yh=!0}Gi=null;break;case 5:xs(n,t);break;case 4:s=ji,ji=!1,xs(n,t),ji&&(bu=!0),ji=s;break;case 22:t.memoizedState===null&&(a.memoizedState!==null?dh(t,!1):xs(n,t));break;case 30:s=ji,u=qg(),ji=!1,xs(n,t),ji&&(t.flags|=4);var f=t.memoizedProps,_=t.stateNode;n=na(f,_),_=na(a.memoizedProps,_);var E=ia(f.default,f.update);E==="none"?n=!1:(f=a.memoizedState,a.memoizedState=null,a=t.child,Wn=0,n=vh(t,a,n,_,E,f,!0),Wn!==(f===null?0:f.length)&&(t.flags|=32)),(t.flags&4)!==0&&n?(Rs(t,t.memoizedProps.onUpdate),Gi=u):u!==null&&(u.push.apply(u,Gi),Gi=u),ji=(t.flags&32)!==0?!0:s;break;default:xs(n,t)}}function Xi(t,n){if(n.subtreeFlags&8772)for(n=n.child;n!==null;)$g(t,n.alternate,n),n=n.sibling}function Xa(t,n){for(t=t.child;t!==null;){var a=t,s=n;switch(a.tag){case 0:case 11:case 14:case 15:ja(4,a,a.return),Xa(a,s);break;case 1:An(a,a.return);var u=a.stateNode;typeof u.componentWillUnmount=="function"&&Vg(a,a.return,u),Xa(a,s);break;case 27:(s&2)!==0&&sv(a.stateNode,a.type,a.memoizedProps);case 5:An(a,a.return),a.tag!==5&&a.tag!==27||Wo(a),Xa(a,s);break;case 6:Wo(a);break;case 26:An(a,a.return),u=a.stateNode,a.memoizedState!==null||u===null||De||u.parentNode.removeChild(u),Xa(a,s);break;case 22:a.memoizedState===null&&Xa(a,s);break;case 30:An(a,a.return),Xa(a,s);break;case 7:An(a,a.return);default:Xa(a,s)}t=t.sibling}}function Ai(t,n,a){for(a=(n.subtreeFlags&8772)!==0?a:a&-2,n=n.child;n!==null;){var s=n.alternate,u=t,f=n,_=f.flags,E=(a&1)!==0;switch(f.tag){case 0:case 11:case 15:Ai(u,f,a),Xo(4,f);break;case 1:if(Ai(u,f,a),s=f,u=s.stateNode,typeof u.componentDidMount=="function")try{u.componentDidMount()}catch(rt){Ue(s,s.return,rt)}if(s=f,u=s.updateQueue,u!==null){var P=s.stateNode;try{var q=u.shared.hiddenCallbacks;if(q!==null)for(u.shared.hiddenCallbacks=null,u=0;u<q.length;u++)Cm(q[u],P)}catch(rt){Ue(s,s.return,rt)}}E&&_&64&&Gg(f),Hi(f,f.return);break;case 27:(a&2)!==0&&Xg(f);case 5:f.tag!==5&&f.tag!==27||kg(f),Ai(u,f,a),E&&s===null&&_&4&&uh(f),Hi(f,f.return);break;case 6:kg(f);break;case 26:P=f.stateNode,f.memoizedState!==null||P===null||xn||rd(nl(P.ownerDocument),f.type,P),Ai(u,f,a),E&&s===null&&_&4&&uh(f),Hi(f,f.return);break;case 12:Ai(u,f,a);break;case 31:Ai(u,f,a),E&&_&4&&i0(u,f);break;case 13:Ai(u,f,a),E&&_&4&&a0(u,f);break;case 22:f.memoizedState===null&&Ai(u,f,a),Hi(f,f.return);break;case 30:Ai(u,f,a),Hi(f,f.return);break;case 7:Hi(f,f.return);default:Ai(u,f,a)}n=n.sibling}}function Mh(t,n){var a=null;t!==null&&t.memoizedState!==null&&t.memoizedState.cachePool!==null&&(a=t.memoizedState.cachePool.pool),t=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(t=n.memoizedState.cachePool.pool),t!==a&&(t!=null&&t.refCount++,a!=null&&Uo(a))}function Eh(t,n){t=null,n.alternate!==null&&(t=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==t&&(n.refCount++,t!=null&&Uo(t))}function pi(t,n,a,s){var u=(a&335544064)===a;if(n.subtreeFlags&(u?10262:10256))for(n=n.child;n!==null;)l0(t,n,a,s),n=n.sibling;else u&&Kg(n)}function l0(t,n,a,s){var u=(a&335544064)===a;u&&n.alternate===null&&n.return!==null&&n.return.alternate!==null&&Eu(n);var f=n.flags;switch(n.tag){case 0:case 11:case 15:pi(t,n,a,s),f&2048&&Xo(9,n);break;case 1:pi(t,n,a,s);break;case 3:pi(t,n,a,s),u&&yh&&(t=t.containerInfo,t=t.nodeType===9?t.body:t.nodeName==="HTML"?t.ownerDocument.body:t,t.style.viewTransitionName==="root"&&(t.style.viewTransitionName=""),t=t.ownerDocument.documentElement,t!==null&&t.style.viewTransitionName==="none"&&(t.style.viewTransitionName="")),f&2048&&(f=null,n.alternate!==null&&(f=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==f&&(n.refCount++,f!=null&&Uo(f)));break;case 12:if(f&2048){pi(t,n,a,s),f=n.stateNode;try{var _=n.memoizedProps,E=_.id,P=_.onPostCommit;typeof P=="function"&&P(E,n.alternate===null?"mount":"update",f.passiveEffectDuration,-0)}catch(q){Ue(n,n.return,q)}}else pi(t,n,a,s);break;case 31:pi(t,n,a,s);break;case 13:pi(t,n,a,s);break;case 23:break;case 22:_=n.stateNode,E=n.alternate,n.memoizedState!==null?(u&&E!==null&&E.memoizedState===null&&Eu(E),_._visibility&2?pi(t,n,a,s):Yo(t,n)):(u&&E!==null&&E.memoizedState!==null&&Eu(n),_._visibility&2?pi(t,n,a,s):(_._visibility|=2,Ss(t,n,a,s,(n.subtreeFlags&10256)!==0||!1))),f&2048&&Mh(E,n);break;case 24:pi(t,n,a,s),f&2048&&Eh(n.alternate,n);break;case 30:u&&(f=n.alternate,f!==null&&(Vi(f.child,!0),Vi(n.child,!0))),pi(t,n,a,s);break;default:pi(t,n,a,s)}}function Ss(t,n,a,s,u){for(u=u&&((n.subtreeFlags&10256)!==0||!1),n=n.child;n!==null;){var f=t,_=n,E=a,P=s,q=_.flags;switch(_.tag){case 0:case 11:case 15:Ss(f,_,E,P,u),Xo(8,_);break;case 23:break;case 22:var rt=_.stateNode;_.memoizedState!==null?rt._visibility&2?Ss(f,_,E,P,u):Yo(f,_):(rt._visibility|=2,Ss(f,_,E,P,u)),u&&q&2048&&Mh(_.alternate,_);break;case 24:Ss(f,_,E,P,u),u&&q&2048&&Eh(_.alternate,_);break;default:Ss(f,_,E,P,u)}n=n.sibling}}function Yo(t,n){if(n.subtreeFlags&10256)for(n=n.child;n!==null;){var a=t,s=n,u=s.flags;switch(s.tag){case 22:Yo(a,s),u&2048&&Mh(s.alternate,s);break;case 24:Yo(a,s),u&2048&&Eh(s.alternate,s);break;default:Yo(a,s)}n=n.sibling}}var Lr=8192;function Ur(t,n,a){if(t.subtreeFlags&Lr)for(t=t.child;t!==null;)u0(t,n,a),t=t.sibling}function u0(t,n,a){switch(t.tag){case 26:Ur(t,n,a),t.flags&Lr&&(t.memoizedState!==null?iE(a,Ti,t.memoizedState,t.memoizedProps):(t=t.stateNode,(n&335544128)===n&&gv(a,t)));break;case 5:Ur(t,n,a),t.flags&Lr&&(t=t.stateNode,(n&335544128)===n&&gv(a,t));break;case 3:case 4:var s=Ti;Ti=nl(t.stateNode.containerInfo),Ur(t,n,a),Ti=s;break;case 22:t.memoizedState===null&&(s=t.alternate,s!==null&&s.memoizedState!==null?(s=Lr,Lr=16777216,Ur(t,n,a),Lr=s):Ur(t,n,a));break;case 30:if((t.flags&Lr)!==0&&(s=t.memoizedProps.name,s!=null&&s!=="auto")){var u=t.stateNode;u.paired=null,ti===null&&(ti=new Map),ti.set(s,u)}Ur(t,n,a);break;default:Ur(t,n,a)}}function c0(t){var n=t.alternate;if(n!==null&&(t=n.child,t!==null)){n.child=null;do n=t.sibling,t.sibling=null,t=n;while(t!==null)}}function Zo(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var s=n[a];Sn=s,h0(s,t)}c0(t)}if(t.subtreeFlags&10256)for(t=t.child;t!==null;)f0(t),t=t.sibling}function f0(t){switch(t.tag){case 0:case 11:case 15:Zo(t),t.flags&2048&&ja(9,t,t.return);break;case 3:Zo(t);break;case 12:Zo(t);break;case 22:var n=t.stateNode;t.memoizedState!==null&&n._visibility&2&&(t.return===null||t.return.tag!==13)?(n._visibility&=-3,Ru(t)):Zo(t);break;default:Zo(t)}}function Ru(t){var n=t.deletions;if((t.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var s=n[a];Sn=s,h0(s,t)}c0(t)}for(t=t.child;t!==null;){switch(n=t,n.tag){case 0:case 11:case 15:ja(8,n,n.return),Ru(n);break;case 22:a=n.stateNode,a._visibility&2&&(a._visibility&=-3,Ru(n));break;default:Ru(n)}t=t.sibling}}function h0(t,n){for(;Sn!==null;){var a=Sn;switch(a.tag){case 0:case 11:case 15:ja(8,a,n);break;case 23:case 22:if(a.memoizedState!==null&&a.memoizedState.cachePool!==null){var s=a.memoizedState.cachePool.pool;s!=null&&s.refCount++}break;case 24:Uo(a.memoizedState.cache)}if(s=a.child,s!==null)s.return=a,Sn=s;else t:for(a=t;Sn!==null;){s=Sn;var u=s.sibling,f=s.return;if(e0(s),s===a){Sn=null;break t}if(u!==null){u.return=f,Sn=u;break t}Sn=f}}}var JS={getCacheForType:function(t){var n=En(un),a=n.data.get(t);return a===void 0&&(a=t(),n.data.set(t,a)),a},cacheSignal:function(){return En(un).controller.signal}},$S=typeof WeakMap=="function"?WeakMap:Map,we=0,Be=null,_e=null,xe=0,Le=0,ei=null,Wa=!1,Ms=!1,bh=!1,ha=0,an=0,qa=0,Nr=0,wu=0,ni=0,Es=0,Ko=null,Yn=null,Th=!1,Cu=0,d0=0,Du=1/0,Lu=null,Ya=null,Je=0,Ri=null,Or=null,Wi=0,Ah=0,Rh=null,p0=null,bs=null,Ts=null,As=null,Qo=0,Uu=null;function ii(){return(we&2)!==0&&xe!==0?xe&-xe:bt.T!==null?Ih():oe()}function m0(){if(ni===0)if((xe&536870912)===0||me){var t=Qi;Qi<<=1,(Qi&3932160)===0&&(Qi=262144),ni=t}else ni=536870912;return t=bn.current,t!==null&&(t.flags|=32),ni}function Rs(t,n){if(n!=null){var a=t.stateNode,s=a.ref;s===null&&(s=a.ref=Z0(na(t.memoizedProps,a))),Ts===null&&(Ts=[]),Ts.push(n.bind(null,s))}}function Zn(t,n,a){(t===Be&&(Le===2||Le===9)||t.cancelPendingCommit!==null)&&(ws(t,0),Za(t,xe,ni,!1)),mt(t,a),((we&2)===0||t!==Be)&&(t===Be&&((we&2)===0&&(Nr|=a),an===4&&Za(t,xe,ni,!1)),qi(t))}function g0(t,n,a){if((we&6)!==0)throw Error(r(327));var s=!a&&(n&127)===0&&(n&t.expiredLanes)===0||pr(t,n),u=s?nM(t,n):Ch(t,n,!0),f=s;do{if(u===0){Ms&&!s&&Za(t,n,0,!1);break}else{if(a=t.current.alternate,f&&!tM(a)){u=Ch(t,n,!1),f=!1;continue}if(u===2){if(f=n,t.errorRecoveryDisabledLanes&f)var _=0;else _=t.pendingLanes&-536870913,_=_!==0?_:_&536870912?536870912:0;if(_!==0){n=_;t:{var E=t;u=Ko;var P=E.current.memoizedState.isDehydrated;if(P&&(ws(E,_).flags|=256),_=Ch(E,_,!1),_!==2&&_!==6){if(bh&&!P){E.errorRecoveryDisabledLanes|=f,Nr|=f,u=4;break t}f=Yn,Yn=u,f!==null&&(Yn===null?Yn=f:Yn.push.apply(Yn,f))}u=_}if(f=!1,u!==2)continue}}if(u===1){ws(t,0),Za(t,n,0,!0);break}t:{switch(s=t,f=u,f){case 0:case 1:throw Error(r(345));case 4:if((n&4194048)!==n&&(n&62914560)!==n)break;case 6:Za(s,n,ni,!Wa);break t;case 2:Yn=null;break;case 3:case 5:break;default:throw Error(r(329))}if((n&62914560)===n&&(u=Cu+300-k(),10<u)){if(Za(s,n,ni,!Wa),Jr(s,0,!0)!==0)break t;Wi=n,s.timeoutHandle=Yh(v0.bind(null,s,a,Yn,Lu,Th,n,ni,Nr,Es,Wa,f,"Throttled",-0,0),u);break t}v0(s,a,Yn,Lu,Th,n,ni,Nr,Es,Wa,f,null,-0,0)}}break}while(!0);qi(t)}function v0(t,n,a,s,u,f,_,E,P,q,rt,yt,j,nt){t.timeoutHandle=-1;var Ot=n.subtreeFlags,Wt=(f&335544064)===f;if(yt=null,(Wt||Ot&8192||(Ot&16785408)===16785408)&&(yt={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Ii},ti=null,u0(n,f,yt),Wt&&(Ot=yt,Wt=t.containerInfo,Wt=(Wt.nodeType===9?Wt:Wt.ownerDocument).__reactViewTransition,Wt!=null&&(Ot.count++,Ot.waitingForViewTransition=!0,Ot=rl.bind(Ot),Wt.finished.then(Ot,Ot))),Ot=(f&62914560)===f?Cu-k():(f&4194048)===f?d0-k():0,Ot=aE(yt,Ot),Ot!==null)){Wi=f,t.cancelPendingCommit=Ot(T0.bind(null,t,n,f,a,s,u,_,E,P,q,rt,yt,null,j,nt)),Za(t,f,_,!q);return}T0(t,n,f,a,s,u,_,E,P,q,rt,yt)}function tM(t){for(var n=t;;){var a=n.tag;if((a===0||a===11||a===15)&&n.flags&16384&&(a=n.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var s=0;s<a.length;s++){var u=a[s],f=u.getSnapshot;u=u.value;try{if(!Jn(f(),u))return!1}catch{return!1}}if(a=n.child,n.subtreeFlags&16384&&a!==null)a.return=n,n=a;else{if(n===t)break;for(;n.sibling===null;){if(n.return===null||n.return===t)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function Za(t,n,a,s){n=L(t,n),n&=~wu,n&=~Nr,t.suspendedLanes|=n,t.pingedLanes&=~n,s&&(t.warmLanes|=n),s=t.expirationTimes;for(var u=n;0<u;){var f=31-Dn(u),_=1<<f;s[f]=-1,u&=~_}a!==0&&Jt(t,a,n)}function Nu(){return(we&6)===0?(Jo(0),!1):!0}function wh(){if(_e!==null){if(Le===0)var t=_e.return;else t=_e,sa=Sr=null,zf(t),ps=null,Po=0,t=_e;for(;t!==null;)Hg(t.alternate,t),t=t.return;_e=null}}function ws(t,n){var a=t.timeoutHandle;return a!==-1&&(t.timeoutHandle=-1,bM(a)),a=t.cancelPendingCommit,a!==null&&(t.cancelPendingCommit=null,a()),Wi=0,wh(),Be=t,_e=a=aa(t.current,null),xe=n,Le=0,ei=null,Wa=!1,Ms=pr(t,n),bh=!1,Es=ni=wu=Nr=qa=an=0,Yn=Ko=null,Th=!1,ha=L(t,n),Gl(),a}function _0(t,n){le=null,bt.H=hu,n===ds||n===Jl?(n=Tm(),Le=3):n===Ef?(n=Tm(),Le=4):Le=n===Qf?8:n!==null&&typeof n=="object"&&typeof n.then=="function"?6:1,ei=n,_e===null&&(an=1,du(t,ci(n,t.current)))}function y0(){var t=bn.current;return t===null?!0:(xe&4194048)===xe?Ln===null:(xe&62914560)===xe||(xe&536870912)!==0?t===Ln:!1}function x0(){var t=bt.H;return bt.H=hu,t===null?hu:t}function S0(){var t=bt.A;return bt.A=JS,t}function Ou(){an=4,Wa||(xe&4194048)!==xe&&bn.current!==null||(Ms=!0),(qa&134217727)===0&&(Nr&134217727)===0||Be===null||Za(Be,xe,ni,!1)}function Ch(t,n,a){var s=we;we|=2;var u=x0(),f=S0();(Be!==t||xe!==n)&&(Lu=null,ws(t,n)),n=!1;var _=an;t:do try{if(Le!==0&&_e!==null){var E=_e,P=ei;switch(Le){case 8:wh(),_=6;break t;case 3:case 2:case 9:case 6:bn.current===null&&(n=!0);var q=Le;if(Le=0,ei=null,Cs(t,E,P,q),a&&Ms){_=0;break t}break;default:q=Le,Le=0,ei=null,Cs(t,E,P,q)}}eM(),_=an;break}catch(rt){_0(t,rt)}while(!0);return n&&t.shellSuspendCounter++,sa=Sr=null,we=s,bt.H=u,bt.A=f,_e===null&&(Be=null,xe=0,Gl()),_}function eM(){for(;_e!==null;)M0(_e)}function nM(t,n){var a=we;we|=2;var s=x0(),u=S0();Be!==t||xe!==n?(Lu=null,Du=k()+500,ws(t,n)):Ms=pr(t,n);t:do try{if(Le!==0&&_e!==null){n=_e;var f=ei;e:switch(Le){case 1:Le=0,ei=null,Cs(t,n,f,1);break;case 2:case 9:if(Em(f)){Le=0,ei=null,E0(n);break}n=function(){Le!==2&&Le!==9||Be!==t||(Le=7),qi(t)},f.then(n,n);break t;case 3:Le=7;break t;case 4:Le=5;break t;case 7:Em(f)?(Le=0,ei=null,E0(n)):(Le=0,ei=null,Cs(t,n,f,7));break;case 5:var _=null;switch(_e.tag){case 26:_=_e.memoizedState;case 5:case 27:var E=_e;if(_?pv(_):E.stateNode.complete){Le=0,ei=null;var P=E.sibling;if(P!==null)_e=P;else{var q=E.return;q!==null?(_e=q,Pu(q)):_e=null}break e}}Le=0,ei=null,Cs(t,n,f,5);break;case 6:Le=0,ei=null,Cs(t,n,f,6);break;case 8:wh(),an=6;break t;default:throw Error(r(462))}}iM();break}catch(rt){_0(t,rt)}while(!0);return sa=Sr=null,bt.H=s,bt.A=u,we=a,_e!==null?0:(Be=null,xe=0,Gl(),an)}function iM(){for(;_e!==null&&!ae();)M0(_e)}function M0(t){var n=Bg(t.alternate,t,ha);t.memoizedProps=t.pendingProps,n===null?Pu(t):_e=n}function E0(t){var n=t,a=n.alternate;switch(n.tag){case 15:case 0:n=Lg(a,n,n.pendingProps,n.type,void 0,xe);break;case 11:n=Lg(a,n,n.pendingProps,n.type.render,n.ref,xe);break;case 5:zf(n);var s=n;s===yn&&(me?(ql(s),s.tag===5&&s.stateNode!=null&&(He=s.stateNode)):(ql(s),me=!0));default:Hg(a,n),n=_e=hm(n,ha),n=Bg(a,n,ha)}t.memoizedProps=t.pendingProps,n===null?Pu(t):_e=n}function Cs(t,n,a,s){sa=Sr=null,zf(n),ps=null,Po=0;var u=n.return;try{if(jS(t,u,n,a,xe)){an=1,du(t,ci(a,t.current)),_e=null;return}}catch(f){if(u!==null)throw _e=u,f;an=1,du(t,ci(a,t.current)),_e=null;return}n.flags&32768?(me||s===1?t=!0:Ms||(xe&536870912)!==0?t=!1:(Wa=t=!0,(s===2||s===9||s===3||s===6)&&(s=bn.current,s!==null&&s.tag===13&&(s.flags|=16384))),b0(n,t)):Pu(n)}function Pu(t){var n=t;do{if((n.flags&32768)!==0){b0(n,Wa);return}t=n.return;var a=YS(n.alternate,n,ha);if(a!==null){_e=a;return}if(n=n.sibling,n!==null){_e=n;return}_e=n=t}while(n!==null);an===0&&(an=5)}function b0(t,n){do{var a=ZS(t.alternate,t);if(a!==null){a.flags&=32767,_e=a;return}if(a=t.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!n&&(t=t.sibling,t!==null)){_e=t;return}_e=t=a}while(t!==null);an=6,_e=null}function T0(t,n,a,s,u,f,_,E,P,q,rt,yt){t.cancelPendingCommit=null;do zu();while(Je!==0);if((we&6)!==0)throw Error(r(327));if(n!==null){if(n===t.current)throw Error(r(177));t===Be&&(_e=Be=null,xe=0),Or=n,Ri=t,Wi=a,Rh=u,p0=s,aM(t,n,a,_,E,P,yt)}}function aM(t,n,a,s,u,f,_){var E=n.lanes|n.childLanes;if(Ah=E,E|=cf,Xt(t,a,E,s,u,f),Ts=null,(a&335544064)===a?(As=US(t),s=10262):(As=null,s=10256),(n.subtreeFlags&s)!==0||(n.flags&s)!==0?(t.callbackNode=null,t.callbackPriority=0,cM(Ut,function(){return Nh(),null})):(t.callbackNode=null,t.callbackPriority=0),Su=!1,s=(n.flags&13878)!==0,(n.subtreeFlags&13878)!==0||s){s=bt.T,bt.T=null,u=V.p,V.p=2,f=we,we|=4;try{KS(t,n,a)}finally{we=f,V.p=u,bt.T=s}}Je=1,Su?bs=DM(_,t.containerInfo,As,Dh,Lh,sM,Uh,Nh,rM):(Dh(),Lh(),Uh())}function rM(t){if(Je!==0){var n=Ri.onRecoverableError;n(t,{componentStack:null})}}function sM(){Je===3&&(Je=0,o0(Or,Ri),Je=4)}function Dh(){if(Je===1){Je=0;var t=Ri,n=Or,a=Wi,s=(n.flags&13878)!==0;if((n.subtreeFlags&13878)!==0||s){s=bt.T,bt.T=null;var u=V.p;V.p=2;var f=we;we|=4;try{qo=bu=!1,r0(n,t,a),a=Xh;var _=nm(t.containerInfo),E=a.focusedElem,P=a.selectionRange;if(_!==E&&E&&E.ownerDocument&&em(E.ownerDocument.documentElement,E)){if(P!==null&&rf(E)){var q=P.start,rt=P.end;if(rt===void 0&&(rt=q),"selectionStart"in E)E.selectionStart=q,E.selectionEnd=Math.min(rt,E.value.length);else{var yt=E.ownerDocument||document,j=yt&&yt.defaultView||window;if(j.getSelection){var nt=j.getSelection(),Ot=E.textContent.length,Wt=Math.min(P.start,Ot),ue=P.end===void 0?Wt:Math.min(P.end,Ot);!nt.extend&&Wt>ue&&(_=ue,ue=Wt,Wt=_);var W=tm(E,Wt),H=tm(E,ue);if(W&&H&&(nt.rangeCount!==1||nt.anchorNode!==W.node||nt.anchorOffset!==W.offset||nt.focusNode!==H.node||nt.focusOffset!==H.offset)){var $=yt.createRange();$.setStart(W.node,W.offset),nt.removeAllRanges(),Wt>ue?(nt.addRange($),nt.extend(H.node,H.offset)):($.setEnd(H.node,H.offset),nt.addRange($))}}}}for(yt=[],nt=E;nt=nt.parentNode;)nt.nodeType===1&&yt.push({element:nt,left:nt.scrollLeft,top:nt.scrollTop});for(typeof E.focus=="function"&&E.focus(),E=0;E<yt.length;E++){var _t=yt[E];_t.element.scrollLeft=_t.left,_t.element.scrollTop=_t.top}}Is=!!jh,Xh=jh=null}finally{we=f,V.p=u,bt.T=s}}t.current=n,Je=2}}function Lh(){if(Je===2){Je=0;var t=Ri,n=Or,a=(n.flags&8772)!==0;if((n.subtreeFlags&8772)!==0||a){a=bt.T,bt.T=null;var s=V.p;V.p=2;var u=we;we|=4;try{$g(t,n.alternate,n)}finally{we=u,V.p=s,bt.T=a}}Je=3}}function Uh(){if(Je===4||Je===3){Je=0;var t=bs;bs=null,ve();var n=Ri,a=Or,s=Wi,u=p0,f=(s&335544064)===s?10262:10256;if((a.subtreeFlags&f)!==0||(a.flags&f)!==0?Je=5:(Je=0,Or=Ri=null,A0(n,n.pendingLanes)),f=n.pendingLanes,f===0&&(Ya=null),te(s),a=a.stateNode,je&&typeof je.onCommitFiberRoot=="function")try{je.onCommitFiberRoot(Ae,a,void 0,(a.current.flags&128)===128)}catch{}if(u!==null){a=bt.T,f=V.p,V.p=2,bt.T=null;try{for(var _=n.onRecoverableError,E=0;E<u.length;E++){var P=u[E];_(P.value,{componentStack:P.stack})}}finally{bt.T=a,V.p=f}}if(u=Ts,_=As,As=null,u!==null&&(Ts=null,_===null&&(_=[]),t!==null))for(P=0;P<u.length;P++)a=(0,u[P])(_),a!==void 0&&t.finished.finally(a);(Wi&3)!==0&&zu(),qi(n),f=n.pendingLanes,(s&261930)!==0&&(f&42)!==0?n===Uu?Qo++:(Qo=0,Uu=n):(Qo=0,Uu=null),Jo(0)}}function A0(t,n){(t.pooledCacheLanes&=n)===0&&(n=t.pooledCache,n!=null&&(t.pooledCache=null,Uo(n)))}function zu(){return bs!==null&&(bs.skipTransition(),bs=null),Dh(),Lh(),Uh(),Nh()}function Nh(){if(Je!==5)return!1;var t=Ri,n=Ah;Ah=0;var a=te(Wi),s=bt.T,u=V.p;try{V.p=32>a?32:a,bt.T=null,a=Rh,Rh=null;var f=Ri,_=Wi;if(Je=0,Or=Ri=null,Wi=0,(we&6)!==0)throw Error(r(331));var E=we;if(we|=4,f0(f.current),l0(f,f.current,_,a),we=E,Jo(0,!1),je&&typeof je.onPostCommitFiberRoot=="function")try{je.onPostCommitFiberRoot(Ae,f)}catch{}return!0}finally{V.p=u,bt.T=s,A0(t,n)}}function R0(t,n,a){n=ci(a,n),n=Kf(t.stateNode,n,2),t=Ha(t,n,2),t!==null&&(mt(t,2),qi(t))}function Ue(t,n,a){if(t.tag===3)R0(t,t,a);else for(;n!==null;){if(n.tag===3){R0(n,t,a);break}else if(n.tag===1){var s=n.stateNode;if(typeof n.type.getDerivedStateFromError=="function"||typeof s.componentDidCatch=="function"&&(Ya===null||!Ya.has(s))){t=ci(a,t),a=Eg(2),s=Ha(n,a,2),s!==null&&(bg(a,s,n,t),mt(s,2),qi(s));break}}n=n.return}}function Oh(t,n,a){var s=t.pingCache;if(s===null){s=t.pingCache=new $S;var u=new Set;s.set(n,u)}else u=s.get(n),u===void 0&&(u=new Set,s.set(n,u));u.has(a)||(bh=!0,u.add(a),t=oM.bind(null,t,n,a),n.then(t,t))}function oM(t,n,a){var s=t.pingCache;s!==null&&s.delete(n),t.pingedLanes|=t.suspendedLanes&a,t.warmLanes&=~a,Be===t&&(xe&a)===a&&((an===4||an===3&&(xe&62914560)===xe&&300>k()-Cu)&&(we&2)===0?ws(t,0):wu|=a,Es===xe&&(Es=0)),qi(t)}function w0(t,n){n===0&&(n=gt()),t=_r(t,n),t!==null&&(mt(t,n),qi(t))}function lM(t){var n=t.memoizedState,a=0;n!==null&&(a=n.retryLane),w0(t,a)}function uM(t,n){var a=0;switch(t.tag){case 31:case 13:var s=t.stateNode,u=t.memoizedState;u!==null&&(a=u.retryLane);break;case 19:s=t.stateNode;break;case 22:s=t.stateNode._retryCache;break;default:throw Error(r(314))}s!==null&&s.delete(n),w0(t,a)}function cM(t,n){return Nt(t,n)}var Ds=null,Ls=null,Ph=!1,Iu=!1,zh=!1,Ka=0;function qi(t){t!==Ls&&t.next===null&&(Ls===null?Ds=Ls=t:Ls=Ls.next=t),Iu=!0,Ph||(Ph=!0,hM())}function Jo(t,n){if(!zh&&Iu){zh=!0;do for(var a=!1,s=Ds;s!==null;){if(t!==0){var u=s.pendingLanes;if(u===0)var f=0;else{var _=s.suspendedLanes,E=s.pingedLanes;f=(1<<31-Dn(42|t)+1)-1,f&=u&~(_&~E),f=f&201326741?f&201326741|1:f?f|2:0}f!==0&&(a=!0,U0(s,f))}else f=xe,f=Jr(s,s===Be?f:0,s.cancelPendingCommit!==null||s.timeoutHandle!==-1),(f&3)===0||pr(s,f)||(a=!0,U0(s,f));s=s.next}while(a);zh=!1}}function fM(){C0()}function C0(){Iu=Ph=!1;var t=0;Ka!==0&&EM()&&(t=Ka);for(var n=k(),a=null,s=Ds;s!==null;){var u=s.next,f=D0(s,n);f===0?(s.next=null,a===null?Ds=u:a.next=u,u===null&&(Ls=a)):(a=s,(t!==0||(f&3)!==0)&&(Iu=!0)),s=u}Je!==0&&Je!==5||Jo(t),Ka!==0&&(Ka=0)}function D0(t,n){for(var a=t.suspendedLanes,s=t.pingedLanes,u=t.expirationTimes,f=t.pendingLanes&-62914561;0<f;){var _=31-Dn(f),E=1<<_,P=u[_];P===-1?((E&a)===0||(E&s)!==0)&&(u[_]=ot(E,n)):P<=n&&(t.expiredLanes|=E),f&=~E}if(n=Be,a=xe,a=Jr(t,t===n?a:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),s=t.callbackNode,a===0||t===n&&(Le===2||Le===9)||t.cancelPendingCommit!==null)return s!==null&&s!==null&&It(s),t.callbackNode=null,t.callbackPriority=0;if((a&3)===0||pr(t,a)){if(n=a&-a,n===t.callbackPriority)return n;switch(s!==null&&It(s),te(a)){case 2:case 8:a=Rt;break;case 32:a=Ut;break;case 268435456:a=Ee;break;default:a=Ut}return s=L0.bind(null,t),a=Nt(a,s),t.callbackPriority=n,t.callbackNode=a,n}return s!==null&&s!==null&&It(s),t.callbackPriority=2,t.callbackNode=null,2}function L0(t,n){if(Je!==0&&Je!==5)return t.callbackNode=null,t.callbackPriority=0,null;var a=t.callbackNode;if(zu()&&t.callbackNode!==a)return null;var s=xe;return s=Jr(t,t===Be?s:0,t.cancelPendingCommit!==null||t.timeoutHandle!==-1),s===0?null:(g0(t,s,n),D0(t,k()),t.callbackNode!=null&&t.callbackNode===a?L0.bind(null,t):null)}function U0(t,n){if(zu())return null;g0(t,n,!0)}function hM(){TM(function(){(we&6)!==0?Nt(dt,fM):C0()})}function Ih(){if(Ka===0){var t=br;t===0&&(t=hr,hr<<=1,(hr&261888)===0&&(hr=256)),Ka=t}return Ka}function N0(t){return t==null||typeof t=="symbol"||typeof t=="boolean"?null:typeof t=="function"?t:Nl(t)}function dM(t,n,a,s,u){if(n==="submit"&&a&&a.stateNode===u){var f=N0((u[We]||null).action),_=s.submitter;_&&(n=(n=_[We]||null)?N0(n.formAction):_.getAttribute("formAction"),n!==null&&(f=n,_=null));var E=new Il("action","action",null,s,u);t.push({event:E,listeners:[{instance:null,listener:function(){if(s.defaultPrevented){if(Ka!==0){var P=new FormData(u,_);Xf(a,{pending:!0,data:P,method:u.method,action:f},null,P)}}else typeof f=="function"&&(E.preventDefault(),P=new FormData(u,_),Xf(a,{pending:!0,data:P,method:u.method,action:f},f,P))},currentTarget:u}]})}}for(var Bh=0;Bh<uf.length;Bh++){var Fh=uf[Bh],pM=Fh.toLowerCase(),mM=Fh[0].toUpperCase()+Fh.slice(1);Ei(pM,"on"+mM)}Ei(rm,"onAnimationEnd"),Ei(sm,"onAnimationIteration"),Ei(om,"onAnimationStart"),Ei("dblclick","onDoubleClick"),Ei("focusin","onFocus"),Ei("focusout","onBlur"),Ei(bS,"onTransitionRun"),Ei(TS,"onTransitionStart"),Ei(AS,"onTransitionCancel"),Ei(lm,"onTransitionEnd"),$r("onMouseEnter",["mouseout","mouseover"]),$r("onMouseLeave",["mouseout","mouseover"]),$r("onPointerEnter",["pointerout","pointerover"]),$r("onPointerLeave",["pointerout","pointerover"]),mr("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),mr("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),mr("onBeforeInput",["compositionend","keypress","textInput","paste"]),mr("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),mr("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),mr("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var $o="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),gM=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat($o));function O0(t,n){n=(n&4)!==0;for(var a=0;a<t.length;a++){var s=t[a],u=s.event;s=s.listeners;t:{var f=void 0;if(n)for(var _=s.length-1;0<=_;_--){var E=s[_],P=E.instance,q=E.currentTarget;if(E=E.listener,P!==f&&u.isPropagationStopped())break t;f=E,u.currentTarget=q;try{f(u)}catch(rt){Hl(rt)}u.currentTarget=null,f=P}else for(_=0;_<s.length;_++){if(E=s[_],P=E.instance,q=E.currentTarget,E=E.listener,P!==f&&u.isPropagationStopped())break t;f=E,u.currentTarget=q;try{f(u)}catch(rt){Hl(rt)}u.currentTarget=null,f=P}}}}function ye(t,n){var a=n[pe];a===void 0&&(a=n[pe]=new Set);var s=t+"__bubble";a.has(s)||(P0(n,t,2,!1),a.add(s))}function Hh(t,n,a){var s=0;n&&(s|=4),P0(a,t,s,n)}var Bu="_reactListening"+Math.random().toString(36).slice(2);function Gh(t){if(!t[Bu]){t[Bu]=!0,xo.forEach(function(a){a!=="selectionchange"&&(gM.has(a)||Hh(a,!1,t),Hh(a,!0,t))});var n=t.nodeType===9?t:t.ownerDocument;n===null||n[Bu]||(n[Bu]=!0,Hh("selectionchange",!1,n))}}function P0(t,n,a,s){switch(bv(n)){case 2:var u=lE;break;case 8:u=uE;break;default:u=od}a=u.bind(null,n,a,t),u=void 0,!Yc||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(u=!0),s?u!==void 0?t.addEventListener(n,a,{capture:!0,passive:u}):t.addEventListener(n,a,!0):u!==void 0?t.addEventListener(n,a,{passive:u}):t.addEventListener(n,a,!1)}function Vh(t,n,a,s,u){var f=s;if((n&1)===0&&(n&2)===0&&s!==null)t:for(;;){if(s===null)return;var _=s.tag;if(_===3||_===4){var E=s.stateNode.containerInfo;if(E===u)break;if(_===4)for(_=s.return;_!==null;){var P=_.tag;if((P===3||P===4)&&_.stateNode.containerInfo===u)return;_=_.return}for(;E!==null;){if(_=Qe(E),_===null)return;if(P=_.tag,P===5||P===6||P===26||P===27){s=f=_;continue t}E=E.parentNode}}s=s.return}Pp(function(){var q=f,rt=Wc(a),yt=[];t:{var j=um.get(t);if(j!==void 0){var nt=Il,Ot=t;switch(t){case"keypress":if(Pl(a)===0)break t;case"keydown":case"keyup":nt=tS;break;case"focusin":Ot="focus",nt=Jc;break;case"focusout":Ot="blur",nt=Jc;break;case"beforeblur":case"afterblur":nt=Jc;break;case"click":if(a.button===2)break t;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":nt=Bp;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":nt=Vx;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":nt=rS;break;case rm:case sm:case om:nt=Xx;break;case lm:nt=oS;break;case"scroll":case"scrollend":nt=Hx;break;case"wheel":nt=uS;break;case"copy":case"cut":case"paste":nt=qx;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":nt=Hp;break;case"submit":nt=iS;break;case"toggle":case"beforetoggle":nt=fS}var Wt=(n&4)!==0,ue=!Wt&&(t==="scroll"||t==="scrollend"),W=Wt?j!==null?j+"Capture":null:j;Wt=[];for(var H=q,$;H!==null;){var _t=H;if($=_t.stateNode,_t=_t.tag,_t!==5&&_t!==26&&_t!==27||$===null||W===null||(_t=So(H,W),_t!=null&&Wt.push(tl(H,_t,$))),ue)break;H=H.return}0<Wt.length&&(j=new nt(j,Ot,null,a,rt),yt.push({event:j,listeners:Wt}))}}if((n&7)===0){t:{if(nt=t==="mouseover"||t==="pointerover",j=t==="mouseout"||t==="pointerout",nt&&a!==Xc&&(Ot=a.relatedTarget||a.fromElement)&&(Qe(Ot)||Ot[Ie]))break t;(j||nt)&&(Ot=rt.window===rt?rt:(nt=rt.ownerDocument)?nt.defaultView||nt.parentWindow:window,j?(nt=a.relatedTarget||a.toElement,j=q,nt=nt?Qe(nt):null,nt!==null&&(ue=c(nt),Wt=nt.tag,nt!==ue||Wt!==5&&Wt!==27&&Wt!==6)&&(nt=null)):(j=null,nt=q),j!==nt&&(Wt=Bp,_t="onMouseLeave",W="onMouseEnter",H="mouse",(t==="pointerout"||t==="pointerover")&&(Wt=Hp,_t="onPointerLeave",W="onPointerEnter",H="pointer"),ue=j==null?Ot:$i(j),$=nt==null?Ot:$i(nt),Ot=new Wt(_t,H+"leave",j,a,rt),Ot.target=ue,Ot.relatedTarget=$,_t=null,Qe(rt)===q&&(Wt=new Wt(W,H+"enter",nt,a,rt),Wt.target=$,Wt.relatedTarget=ue,_t=Wt),ue=_t,Wt=j&&nt?G(j,nt,vM):null,j!==null&&z0(yt,Ot,j,Wt,!1),nt!==null&&ue!==null&&z0(yt,ue,nt,Wt,!0)))}t:{if(j=q?$i(q):window,nt=j.nodeName&&j.nodeName.toLowerCase(),nt==="select"||nt==="input"&&j.type==="file")var Vt=Yp;else if(Wp(j))if(Zp)Vt=SS;else{Vt=yS;var Se=_S}else nt=j.nodeName,!nt||nt.toLowerCase()!=="input"||j.type!=="checkbox"&&j.type!=="radio"?q&&jc(q.elementType)&&(Vt=Yp):Vt=xS;if(Vt&&(Vt=Vt(t,q))){qp(yt,Vt,a,rt);break t}Se&&Se(t,j,q)}switch(Se=q?$i(q):window,t){case"focusin":(Wp(Se)||Se.contentEditable==="true")&&(rs=Se,sf=q,Co=null);break;case"focusout":Co=sf=rs=null;break;case"mousedown":of=!0;break;case"contextmenu":case"mouseup":case"dragend":of=!1,im(yt,a,rt);break;case"selectionchange":if(ES)break;case"keydown":case"keyup":im(yt,a,rt)}var Zt;if(tf)t:{switch(t){case"compositionstart":var ee="onCompositionStart";break t;case"compositionend":ee="onCompositionEnd";break t;case"compositionupdate":ee="onCompositionUpdate";break t}ee=void 0}else as?jp(t,a)&&(ee="onCompositionEnd"):t==="keydown"&&a.keyCode===229&&(ee="onCompositionStart");ee&&(Gp&&a.locale!=="ko"&&(as||ee!=="onCompositionStart"?ee==="onCompositionEnd"&&as&&(Zt=zp()):(La=rt,Zc="value"in La?La.value:La.textContent,as=!0)),Se=Fu(q,ee),0<Se.length&&(ee=new Fp(ee,t,null,a,rt),yt.push({event:ee,listeners:Se}),Zt?ee.data=Zt:(Zt=Xp(a),Zt!==null&&(ee.data=Zt)))),(Zt=dS?pS(t,a):mS(t,a))&&(ee=Fu(q,"onBeforeInput"),0<ee.length&&(Se=new Fp("onBeforeInput","beforeinput",null,a,rt),yt.push({event:Se,listeners:ee}),Se.data=Zt)),dM(yt,t,q,a,rt)}O0(yt,n)})}function tl(t,n,a){return{instance:t,listener:n,currentTarget:a}}function Fu(t,n){for(var a=n+"Capture",s=[];t!==null;){var u=t,f=u.stateNode;if(u=u.tag,u!==5&&u!==26&&u!==27||f===null||(u=So(t,a),u!=null&&s.unshift(tl(t,u,f)),u=So(t,n),u!=null&&s.push(tl(t,u,f))),t.tag===3)return s;t=t.return}return[]}function vM(t){if(t===null)return null;do t=t.return;while(t&&t.tag!==5&&t.tag!==27);return t||null}function z0(t,n,a,s,u){for(var f=n._reactName,_=[];a!==null&&a!==s;){var E=a,P=E.alternate,q=E.stateNode;if(E=E.tag,P!==null&&P===s)break;E!==5&&E!==26&&E!==27||q===null||(P=q,u?(q=So(a,f),q!=null&&_.unshift(tl(a,q,P))):u||(q=So(a,f),q!=null&&_.push(tl(a,q,P)))),a=a.return}_.length!==0&&t.push({event:n,listeners:_})}var _M=/\r\n?/g,yM=/\u0000|\uFFFD/g;function I0(t){return(typeof t=="string"?t:""+t).replace(_M,`
`).replace(yM,"")}function B0(t,n){return n=I0(n),I0(t)===n}function Ne(t,n,a,s,u,f){switch(a){case"children":if(typeof s=="string")n==="body"||n==="textarea"&&s===""||es(t,s);else if(typeof s=="number"||typeof s=="bigint")n!=="body"&&es(t,""+s);else return;break;case"className":Ul(t,"class",s);break;case"tabIndex":Ul(t,"tabindex",s);break;case"dir":case"role":case"viewBox":case"width":case"height":Ul(t,a,s);break;case"style":Np(t,s,f);return;case"data":if(n!=="object"){Ul(t,"data",s);break}case"src":case"href":if(s===""&&(n!=="a"||a!=="href")){t.removeAttribute(a);break}if(s==null||typeof s=="function"||typeof s=="symbol"||typeof s=="boolean"){t.removeAttribute(a);break}s=Nl(s),t.setAttribute(a,s);break;case"action":case"formAction":if(typeof s=="function"){t.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof f=="function"&&(a==="formAction"?(n!=="input"&&Ne(t,n,"name",u.name,u,null),Ne(t,n,"formEncType",u.formEncType,u,null),Ne(t,n,"formMethod",u.formMethod,u,null),Ne(t,n,"formTarget",u.formTarget,u,null)):(Ne(t,n,"encType",u.encType,u,null),Ne(t,n,"method",u.method,u,null),Ne(t,n,"target",u.target,u,null)));if(s==null||typeof s=="symbol"||typeof s=="boolean"){t.removeAttribute(a);break}s=Nl(s),t.setAttribute(a,s);break;case"onClick":s!=null&&(t.onclick=Ii);return;case"onScroll":s!=null&&ye("scroll",t);return;case"onScrollEnd":s!=null&&ye("scrollend",t);return;case"dangerouslySetInnerHTML":if(s!=null){if(typeof s!="object"||!("__html"in s))throw Error(r(61));if(a=s.__html,a!=null){if(u.children!=null)throw Error(r(60));(f!=null?f.__html:void 0)!==a&&(t.innerHTML=a)}}break;case"multiple":t.multiple=s&&typeof s!="function"&&typeof s!="symbol";break;case"muted":t.muted=s&&typeof s!="function"&&typeof s!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(s==null||typeof s=="function"||typeof s=="boolean"||typeof s=="symbol"){t.removeAttribute("xlink:href");break}a=Nl(s),t.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":s!=null&&typeof s!="function"&&typeof s!="symbol"?t.setAttribute(a,s):t.removeAttribute(a);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":s&&typeof s!="function"&&typeof s!="symbol"?t.setAttribute(a,""):t.removeAttribute(a);break;case"capture":case"download":s===!0?t.setAttribute(a,""):s!==!1&&s!=null&&typeof s!="function"&&typeof s!="symbol"?t.setAttribute(a,s):t.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":s!=null&&typeof s!="function"&&typeof s!="symbol"&&!isNaN(s)&&1<=s?t.setAttribute(a,s):t.removeAttribute(a);break;case"rowSpan":case"start":s==null||typeof s=="function"||typeof s=="symbol"||isNaN(s)?t.removeAttribute(a):t.setAttribute(a,s);break;case"popover":ye("beforetoggle",t),ye("toggle",t),Ll(t,"popover",s);break;case"xlinkActuate":ta(t,"http://www.w3.org/1999/xlink","xlink:actuate",s);break;case"xlinkArcrole":ta(t,"http://www.w3.org/1999/xlink","xlink:arcrole",s);break;case"xlinkRole":ta(t,"http://www.w3.org/1999/xlink","xlink:role",s);break;case"xlinkShow":ta(t,"http://www.w3.org/1999/xlink","xlink:show",s);break;case"xlinkTitle":ta(t,"http://www.w3.org/1999/xlink","xlink:title",s);break;case"xlinkType":ta(t,"http://www.w3.org/1999/xlink","xlink:type",s);break;case"xmlBase":ta(t,"http://www.w3.org/XML/1998/namespace","xml:base",s);break;case"xmlLang":ta(t,"http://www.w3.org/XML/1998/namespace","xml:lang",s);break;case"xmlSpace":ta(t,"http://www.w3.org/XML/1998/namespace","xml:space",s);break;case"is":Ll(t,"is",s);break;case"innerText":case"textContent":return;default:if(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")a=Bx.get(a)||a,Ll(t,a,s);else return}be=!0}function kh(t,n,a,s,u,f){switch(a){case"style":Np(t,s,f);return;case"dangerouslySetInnerHTML":if(s!=null){if(typeof s!="object"||!("__html"in s))throw Error(r(61));if(a=s.__html,a!=null){if(u.children!=null)throw Error(r(60));(f!=null?f.__html:void 0)!==a&&(t.innerHTML=a)}}break;case"children":if(typeof s=="string")es(t,s);else if(typeof s=="number"||typeof s=="bigint")es(t,""+s);else return;break;case"onScroll":s!=null&&ye("scroll",t);return;case"onScrollEnd":s!=null&&ye("scrollend",t);return;case"onClick":s!=null&&(t.onclick=Ii);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(!Ep.hasOwnProperty(a))t:{if(a[0]==="o"&&a[1]==="n"&&(u=a.endsWith("Capture"),f=a.slice(2,u?a.length-7:void 0),n=t[We]||null,n=n!=null?n[a]:null,typeof n=="function"&&t.removeEventListener(f,n,u),typeof s=="function")){typeof n!="function"&&n!==null&&(a in t?t[a]=null:t.hasAttribute(a)&&t.removeAttribute(a)),t.addEventListener(f,s,u);break t}be=!0,a in t?t[a]=s:s===!0?t.setAttribute(a,""):Ll(t,a,s)}return}be=!0}function Rn(t,n,a){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":ye("error",t),ye("load",t);var s=!1,u=!1,f;for(f in a)if(a.hasOwnProperty(f)){var _=a[f];if(_!=null)switch(f){case"src":s=!0;break;case"srcSet":u=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(r(137,n));default:Ne(t,n,f,_,a,null)}}u&&Ne(t,n,"srcSet",a.srcSet,a,null),s&&Ne(t,n,"src",a.src,a,null);return;case"input":ye("invalid",t);var E=f=_=u=null,P=null,q=null;for(s in a)if(a.hasOwnProperty(s)){var rt=a[s];if(rt!=null)switch(s){case"name":u=rt;break;case"type":_=rt;break;case"checked":P=rt;break;case"defaultChecked":q=rt;break;case"value":f=rt;break;case"defaultValue":E=rt;break;case"children":case"dangerouslySetInnerHTML":if(rt!=null)throw Error(r(137,n));break;default:Ne(t,n,s,rt,a,null)}}Cp(t,f,E,P,q,_,u,!1);return;case"select":ye("invalid",t),s=_=f=null;for(u in a)if(a.hasOwnProperty(u)&&(E=a[u],E!=null))switch(u){case"value":f=E;break;case"defaultValue":_=E;break;case"multiple":s=E;default:Ne(t,n,u,E,a,null)}n=f,a=_,t.multiple=!!s,n!=null?ts(t,!!s,n,!1):a!=null&&ts(t,!!s,a,!0);return;case"textarea":ye("invalid",t),f=u=s=null;for(_ in a)if(a.hasOwnProperty(_)&&(E=a[_],E!=null))switch(_){case"value":s=E;break;case"defaultValue":u=E;break;case"children":f=E;break;case"dangerouslySetInnerHTML":if(E!=null)throw Error(r(91));break;default:Ne(t,n,_,E,a,null)}Lp(t,s,u,f);return;case"option":for(P in a)if(a.hasOwnProperty(P)&&(s=a[P],s!=null))switch(P){case"selected":t.selected=s&&typeof s!="function"&&typeof s!="symbol";break;default:Ne(t,n,P,s,a,null)}return;case"dialog":ye("beforetoggle",t),ye("toggle",t),ye("cancel",t),ye("close",t);break;case"iframe":case"object":ye("load",t);break;case"video":case"audio":for(s=0;s<$o.length;s++)ye($o[s],t);break;case"image":ye("error",t),ye("load",t);break;case"details":ye("toggle",t);break;case"embed":case"source":case"link":ye("error",t),ye("load",t);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(q in a)if(a.hasOwnProperty(q)&&(s=a[q],s!=null))switch(q){case"children":case"dangerouslySetInnerHTML":throw Error(r(137,n));default:Ne(t,n,q,s,a,null)}return;default:if(jc(n)){for(rt in a)a.hasOwnProperty(rt)&&(s=a[rt],s!==void 0&&kh(t,n,rt,s,a,void 0));return}}for(E in a)a.hasOwnProperty(E)&&(s=a[E],s!=null&&Ne(t,n,E,s,a,null))}var xM={};function SM(t,n,a,s){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var u=null,f=null,_=null,E=null,P=null,q=null,rt=null;for(nt in a){var yt=a[nt];if(a.hasOwnProperty(nt)&&yt!=null)switch(nt){case"checked":break;case"value":break;case"defaultValue":P=yt;default:s.hasOwnProperty(nt)||Ne(t,n,nt,null,s,yt)}}for(var j in s){var nt=s[j];if(yt=a[j],s.hasOwnProperty(j)&&(nt!=null||yt!=null))switch(j){case"type":nt!==yt&&(be=!0),f=nt;break;case"name":nt!==yt&&(be=!0),u=nt;break;case"checked":nt!==yt&&(be=!0),q=nt;break;case"defaultChecked":nt!==yt&&(be=!0),rt=nt;break;case"value":nt!==yt&&(be=!0),_=nt;break;case"defaultValue":nt!==yt&&(be=!0),E=nt;break;case"children":case"dangerouslySetInnerHTML":if(nt!=null)throw Error(r(137,n));break;default:nt!==yt&&Ne(t,n,j,nt,s,yt)}}Vc(t,_,E,P,q,rt,f,u);return;case"select":nt=_=E=j=null;for(f in a)if(P=a[f],a.hasOwnProperty(f)&&P!=null)switch(f){case"value":break;case"multiple":nt=P;default:s.hasOwnProperty(f)||Ne(t,n,f,null,s,P)}for(u in s)if(f=s[u],P=a[u],s.hasOwnProperty(u)&&(f!=null||P!=null))switch(u){case"value":f!==P&&(be=!0),j=f;break;case"defaultValue":f!==P&&(be=!0),E=f;break;case"multiple":f!==P&&(be=!0),_=f;default:f!==P&&Ne(t,n,u,f,s,P)}n=E,a=_,s=nt,j!=null?ts(t,!!a,j,!1):!!s!=!!a&&(n!=null?ts(t,!!a,n,!0):ts(t,!!a,a?[]:"",!1));return;case"textarea":nt=j=null;for(E in a)if(u=a[E],a.hasOwnProperty(E)&&u!=null&&!s.hasOwnProperty(E))switch(E){case"value":break;case"children":break;default:Ne(t,n,E,null,s,u)}for(_ in s)if(u=s[_],f=a[_],s.hasOwnProperty(_)&&(u!=null||f!=null))switch(_){case"value":u!==f&&(be=!0),j=u;break;case"defaultValue":u!==f&&(be=!0),nt=u;break;case"children":break;case"dangerouslySetInnerHTML":if(u!=null)throw Error(r(91));break;default:u!==f&&Ne(t,n,_,u,s,f)}Dp(t,j,nt);return;case"option":for(var Ot in a)if(j=a[Ot],a.hasOwnProperty(Ot)&&j!=null&&!s.hasOwnProperty(Ot))switch(Ot){case"selected":t.selected=!1;break;default:Ne(t,n,Ot,null,s,j)}for(P in s)if(j=s[P],nt=a[P],s.hasOwnProperty(P)&&j!==nt&&(j!=null||nt!=null))switch(P){case"selected":j!==nt&&(be=!0),t.selected=j&&typeof j!="function"&&typeof j!="symbol";break;default:Ne(t,n,P,j,s,nt)}return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var Wt in a)j=a[Wt],a.hasOwnProperty(Wt)&&j!=null&&!s.hasOwnProperty(Wt)&&Ne(t,n,Wt,null,s,j);for(q in s)if(j=s[q],nt=a[q],s.hasOwnProperty(q)&&j!==nt&&(j!=null||nt!=null))switch(q){case"children":case"dangerouslySetInnerHTML":if(j!=null)throw Error(r(137,n));break;default:Ne(t,n,q,j,s,nt)}return;default:if(jc(n)){for(var ue in a)j=a[ue],a.hasOwnProperty(ue)&&j!==void 0&&!s.hasOwnProperty(ue)&&kh(t,n,ue,void 0,s,j);for(rt in s)j=s[rt],nt=a[rt],!s.hasOwnProperty(rt)||j===nt||j===void 0&&nt===void 0||kh(t,n,rt,j,s,nt);return}}for(var W in a)j=a[W],a.hasOwnProperty(W)&&j!=null&&!s.hasOwnProperty(W)&&Ne(t,n,W,null,s,j);for(yt in s)j=s[yt],nt=a[yt],!s.hasOwnProperty(yt)||j===nt||j==null&&nt==null||Ne(t,n,yt,j,s,nt)}function F0(t){switch(t){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function MM(){if(typeof performance.getEntriesByType=="function"){for(var t=0,n=0,a=performance.getEntriesByType("resource"),s=0;s<a.length;s++){var u=a[s],f=u.transferSize,_=u.initiatorType,E=u.duration;if(f&&E&&F0(_)){for(_=0,E=u.responseEnd,s+=1;s<a.length;s++){var P=a[s],q=P.startTime;if(q>E)break;var rt=P.transferSize,yt=P.initiatorType;rt&&F0(yt)&&(P=P.responseEnd,_+=rt*(P<E?1:(E-q)/(P-q)))}if(--s,n+=8*(f+_)/(u.duration/1e3),t++,10<t)break}}if(0<t)return n/t/1e6}return navigator.connection&&(t=navigator.connection.downlink,typeof t=="number")?t:5}var jh=null,Xh=null;function el(t){return t.nodeType===9?t:t.ownerDocument}function H0(t){switch(t){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function G0(t,n){if(t===0)switch(n){case"svg":return 1;case"math":return 2;default:return 0}return t===1&&n==="foreignObject"?0:t}function V0(t,n,a,s){return a=el(a).createElement(t),a[Ce]=s,a[We]=n,Rn(a,t,n),en(a),a}function Wh(t,n){return t==="textarea"||t==="noscript"||typeof n.children=="string"||typeof n.children=="number"||typeof n.children=="bigint"||typeof n.dangerouslySetInnerHTML=="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}var qh=null;function EM(){var t=window.event;return t&&t.type==="popstate"?t===qh?!1:(qh=t,!0):(qh=null,!1)}var Yh=typeof setTimeout=="function"?setTimeout:void 0,bM=typeof clearTimeout=="function"?clearTimeout:void 0,k0=typeof Promise=="function"?Promise:void 0,j0=typeof requestAnimationFrame=="function"?requestAnimationFrame:Yh,TM=typeof queueMicrotask=="function"?queueMicrotask:typeof k0<"u"?function(t){return k0.resolve(null).then(t).catch(AM)}:Yh;function AM(t){setTimeout(function(){throw t})}function Qa(t){return t==="head"}function X0(t,n){var a=n,s=0;do{var u=a.nextSibling;if(t.removeChild(a),u&&u.nodeType===8)if(a=u.data,a==="/$"||a==="/&"){if(s===0){t.removeChild(u),Bs(n);return}s--}else if(a==="$"||a==="$?"||a==="$~"||a==="$!"||a==="&")s++;else if(a==="html")nd(t.ownerDocument.documentElement);else if(a==="head"){a=t.ownerDocument.head,nd(a);for(var f=a.firstChild;f;){var _=f.nextSibling,E=f.nodeName;f[Ca]||E==="SCRIPT"||E==="STYLE"||E==="LINK"&&f.rel.toLowerCase()==="stylesheet"||a.removeChild(f),f=_}}else a==="body"&&nd(t.ownerDocument.body);a=u}while(a);Bs(n)}function W0(t,n){var a=t;t=0;do{var s=a.nextSibling;if(a.nodeType===1?n?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(n?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),s&&s.nodeType===8)if(a=s.data,a==="/$"){if(t===0)break;t--}else a!=="$"&&a!=="$?"&&a!=="$~"&&a!=="$!"||t++;a=s}while(a)}function q0(t,n,a){if(n=CSS.escape(n)!==n?"r-"+btoa(n).replace(/=/g,""):n,t.style.viewTransitionName=n,a!=null&&(t.style.viewTransitionClass=a),a=getComputedStyle(t),a.display==="inline"){if(n=t.getClientRects(),n.length===1)var s=1;else for(var u=s=0;u<n.length;u++){var f=n[u];0<f.width&&0<f.height&&s++}s===1&&(t=t.style,t.display=n.length===1?"inline-block":"block",t.marginTop="-"+a.paddingTop,t.marginBottom="-"+a.paddingBottom)}}function Y0(t,n){t=t.style,n=n.style;var a=n!=null?n.hasOwnProperty("viewTransitionName")?n.viewTransitionName:n.hasOwnProperty("view-transition-name")?n["view-transition-name"]:null:null;t.viewTransitionName=a==null||typeof a=="boolean"?"":(""+a).trim(),a=n!=null?n.hasOwnProperty("viewTransitionClass")?n.viewTransitionClass:n.hasOwnProperty("view-transition-class")?n["view-transition-class"]:null:null,t.viewTransitionClass=a==null||typeof a=="boolean"?"":(""+a).trim(),t.display==="inline-block"&&(n==null?t.display=t.margin="":(a=n.display,t.display=a==null||typeof a=="boolean"?"":a,a=n.margin,a!=null?t.margin=a:(a=n.hasOwnProperty("marginTop")?n.marginTop:n["margin-top"],t.marginTop=a==null||typeof a=="boolean"?"":a,n=n.hasOwnProperty("marginBottom")?n.marginBottom:n["margin-bottom"],t.marginBottom=n==null||typeof n=="boolean"?"":n)))}function RM(t,n,a){return a=a.ownerDocument.defaultView,{rect:t,abs:n.position==="absolute"||n.position==="fixed",clip:n.clipPath!=="none"||n.overflow!=="visible"||n.filter!=="none"||n.mask!=="none"||n.mask!=="none"||n.borderRadius!=="0px",view:0<=t.bottom&&0<=t.right&&t.top<=a.innerHeight&&t.left<=a.innerWidth}}function Zh(t){var n=t.getBoundingClientRect(),a=getComputedStyle(t);return RM(n,a,t)}function wM(t){return t.documentElement.clientHeight}function CM(t){this.addEventListener("load",t),this.addEventListener("error",t)}function DM(t,n,a,s,u,f,_,E,P){var q=n.nodeType===9?n:n.ownerDocument;try{var rt=q.startViewTransition({update:function(){var j=q.defaultView,nt=j.navigation&&j.navigation.transition,Ot=q.fonts.status;s();var Wt=[];if(Ot==="loaded"&&(wM(q),q.fonts.status==="loading"&&Wt.push(q.fonts.ready)),Ot=Wt.length,t!==null)for(var ue=t.suspenseyImages,W=0,H=0;H<ue.length;H++){var $=ue[H];if(!$.complete){var _t=$.getBoundingClientRect();if(0<_t.bottom&&0<_t.right&&_t.top<j.innerHeight&&_t.left<j.innerWidth){if(W+=mv($),W>Vu){Wt.length=Ot;break}$=new Promise(CM.bind($)),Wt.push($)}}}if(0<Wt.length)return j=Promise.race([Promise.all(Wt),new Promise(function(Vt){return setTimeout(Vt,500)})]).then(u,u),(nt?Promise.allSettled([nt.finished,j]):j).then(f,f);if(u(),nt)return nt.finished.then(f,f);f()},types:a});q.__reactViewTransition=rt;var yt=[];return rt.ready.then(function(){for(var j=q.documentElement.getAnimations({subtree:!0}),nt=0;nt<j.length;nt++){var Ot=j[nt],Wt=Ot.effect,ue=Wt.pseudoElement;if(ue!=null&&ue.startsWith("::view-transition")){yt.push(Ot),Ot=Wt.getKeyframes();for(var W=ue=void 0,H=!0,$=0;$<Ot.length;$++){var _t=Ot[$],Vt=_t.width;if(ue===void 0)ue=Vt;else if(ue!==Vt){H=!1;break}if(Vt=_t.height,W===void 0)W=Vt;else if(W!==Vt){H=!1;break}delete _t.width,delete _t.height,_t.transform==="none"&&delete _t.transform}H&&ue!==void 0&&W!==void 0&&(Wt.setKeyframes(Ot),H=getComputedStyle(Wt.target,Wt.pseudoElement),H.width!==ue||H.height!==W)&&(H=Ot[0],H.width=ue,H.height=W,H=Ot[Ot.length-1],H.width=ue,H.height=W,Wt.setKeyframes(Ot))}}_()},function(j){q.__reactViewTransition===rt&&(q.__reactViewTransition=null);try{if(typeof j=="object"&&j!==null)switch(j.name){case"InvalidStateError":(j.message==="View transition was skipped because document visibility state is hidden."||j.message==="Skipping view transition because document visibility state has become hidden."||j.message==="Skipping view transition because viewport size changed."||j.message==="Transition was aborted because of invalid state")&&(j=null)}j!==null&&P(j)}finally{s(),u(),_()}}),rt.finished.finally(function(){for(var j=0;j<yt.length;j++)yt[j].cancel();q.__reactViewTransition===rt&&(q.__reactViewTransition=null),E()}),rt}catch{return s(),u(),_(),null}}function Pr(t,n){this._scope=document.documentElement,this._selector="::view-transition-"+t+"("+n+")"}Pr.prototype.animate=function(t,n){return n=typeof n=="number"?{duration:n}:D({},n),n.pseudoElement=this._selector,this._scope.animate(t,n)},Pr.prototype.getAnimations=function(){for(var t=this._scope,n=this._selector,a=t.getAnimations({subtree:!0}),s=[],u=0;u<a.length;u++){var f=a[u].effect;f!==null&&f.target===t&&f.pseudoElement===n&&s.push(a[u])}return s},Pr.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function Z0(t){return{name:t,group:new Pr("group",t),imagePair:new Pr("image-pair",t),old:new Pr("old",t),new:new Pr("new",t)}}function ai(t){this._fragmentFiber=t,this._observers=this._eventListeners=null}ai.prototype.addEventListener=function(t,n,a){var s=null,u=null;if(!(a!=null&&typeof a!="boolean"&&(s=a.signal||null,s!==null&&s.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var f=this._eventListeners;if(Q0(f,t,n,a)===-1){var _=this,E=n;a!=null&&typeof a!="boolean"&&a.once===!0&&(E=function(P){_.removeEventListener(t,n,a),typeof n=="function"?n.call(this,P):n.handleEvent(P)}),s!==null&&(u=_.removeEventListener.bind(_,t,n,a),s.addEventListener("abort",u,{once:!0}),u=s.removeEventListener.bind(s,"abort",u)),s=Us(a),f.push({type:t,listener:n,optionsOrUseCapture:a,attachedListener:E,cleanup:u}),m(this._fragmentFiber.child,!1,LM,t,E,s)}this._eventListeners=f}};function LM(t,n,a,s){return S(t).addEventListener(n,a,s),!1}ai.prototype.removeEventListener=function(t,n,a){var s=this._eventListeners;if(s!==null&&(n=Q0(s,t,n,a),n!==-1)){var u=s[n];a=u.attachedListener;var f=u.cleanup;u=Us(u.optionsOrUseCapture),m(this._fragmentFiber.child,!1,UM,t,a,u),s.splice(n,1),f!==null&&f()}};function UM(t,n,a,s){return S(t).removeEventListener(n,a,s),!1}function Us(t){return t!=null&&typeof t!="boolean"&&(t.once===!0||t.signal instanceof AbortSignal)?{capture:t.capture,passive:t.passive}:t}function K0(t){return t==null?"c=0":typeof t=="boolean"?"c="+(t?"1":"0"):"c="+(t.capture?"1":"0")}function Q0(t,n,a,s){if(t.length===0)return-1;s=K0(s);for(var u=0;u<t.length;u++){var f=t[u];if(f.type===n&&f.listener===a&&K0(f.optionsOrUseCapture)===s)return u}return-1}ai.prototype.dispatchEvent=function(t){var n=y(this._fragmentFiber);if(n===null)return!0;n=S(n);var a=this._eventListeners;if(a!==null&&0<a.length||!t.bubbles){var s=n.nodeType===9?n.createComment(""):document.createTextNode("");if(a)for(var u=0;u<a.length;u++){var f=a[u];s.addEventListener(f.type,f.attachedListener,Us(f.optionsOrUseCapture))}if(n.appendChild(s),t=s.dispatchEvent(t),a)for(u=0;u<a.length;u++)f=a[u],s.removeEventListener(f.type,f.attachedListener,Us(f.optionsOrUseCapture));return n.removeChild(s),t}return n.dispatchEvent(t)},ai.prototype.focus=function(t){m(this._fragmentFiber.child,!0,J0,t,void 0,void 0)};function J0(t,n){return t.tag===6?!1:(t=S(t),jM(t,n))}ai.prototype.focusLast=function(t){var n=[];m(this._fragmentFiber.child,!0,Kh,n,void 0,void 0);for(var a=n.length-1;0<=a&&!J0(n[a],t);a--);};function Kh(t,n){return n.push(t),!1}ai.prototype.blur=function(){var t=y(this._fragmentFiber);t!==null&&(t=S(t),t=el(t).activeElement,t!==null&&m(this._fragmentFiber.child,!1,NM,t,void 0,void 0))};function NM(t,n){return t.tag===6?!1:(t=S(t),t===n||t.contains(n)?(n.blur(),!0):!1)}ai.prototype.observeUsing=function(t){this._observers===null&&(this._observers=new Set),this._observers.add(t),m(this._fragmentFiber.child,!1,OM,t,void 0,void 0)};function OM(t,n){return t.tag===6||(t=S(t),n.observe(t)),!1}ai.prototype.unobserveUsing=function(t){var n=this._observers;if(n!==null&&n.has(t)){n.delete(t),m(this._fragmentFiber.child,!1,PM,t,void 0,void 0);for(var a=n=0;a<wi.length;a++){var s=wi[a];s.fragmentInstance===this&&s.observer===t?t.unobserve(s.instance):wi[n++]=s}wi.length=n}};function PM(t,n){return t.tag===6||(t=S(t),n.unobserve(t)),!1}var wi=[],Qh=!1;function zM(t,n,a){wi.push({fragmentInstance:t,observer:n,instance:a}),Qh||(Qh=!0,XM(function(){Qh=!1;var s=wi;wi=[];for(var u=0;u<s.length;u++){var f=s[u];f.observer.unobserve(f.instance)}}))}ai.prototype.getClientRects=function(){var t=[];return m(this._fragmentFiber.child,!1,IM,t,void 0,void 0),t};function IM(t,n){if(t.tag===6){t=t.stateNode;var a=t.ownerDocument.createRange();a.selectNodeContents(t),n.push.apply(n,a.getClientRects())}else t=S(t),n.push.apply(n,t.getClientRects());return!1}ai.prototype.getRootNode=function(t){var n=y(this._fragmentFiber);return n===null?this:S(n).getRootNode(t)},ai.prototype.compareDocumentPosition=function(t){var n=y(this._fragmentFiber);if(n===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var a=[];m(this._fragmentFiber.child,!1,Kh,a,void 0,void 0);var s=S(n);if(a.length===0){if(a=s,M(this._fragmentFiber)){t:{for(n=this._fragmentFiber.return;n!==null;){if(n.tag===4){n=n.stateNode.containerInfo;break t}if(n.tag===3||n.tag===5||n.tag===27)break;n=n.return}n=null}n!=null&&(a=n)}n=this._fragmentFiber;var u=s=a.compareDocumentPosition(t);return a===t?u=Node.DOCUMENT_POSITION_CONTAINS:s&Node.DOCUMENT_POSITION_CONTAINED_BY&&(a=b(n)[1],a===null?u=Node.DOCUMENT_POSITION_PRECEDING:(t=S(a).compareDocumentPosition(t),u=t===0||t&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),u|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}n=S(a[0]),u=S(a[a.length-1]);var f=M(this._fragmentFiber)?n.parentElement:s;if(f==null)return Node.DOCUMENT_POSITION_DISCONNECTED;s=f.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_CONTAINED_BY,f=f.compareDocumentPosition(u)&Node.DOCUMENT_POSITION_CONTAINED_BY;var _=n.compareDocumentPosition(t),E=u.compareDocumentPosition(t),P=_&Node.DOCUMENT_POSITION_CONTAINED_BY||E&Node.DOCUMENT_POSITION_CONTAINED_BY;return E=s&&f&&_&Node.DOCUMENT_POSITION_FOLLOWING&&E&Node.DOCUMENT_POSITION_PRECEDING,n=s&&n===t||f&&u===t||P||E?Node.DOCUMENT_POSITION_CONTAINED_BY:!s&&n===t||!f&&u===t?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:_,n&Node.DOCUMENT_POSITION_DISCONNECTED||n&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||BM(n,this._fragmentFiber,a[0],a[a.length-1],t)?n:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function BM(t,n,a,s,u){var f=Qe(u);if(t&Node.DOCUMENT_POSITION_CONTAINED_BY){if(a=!!f)t:{for(;f!==null;){if(f.tag===7&&(f===n||f.alternate===n)){a=!0;break t}f=f.return}a=!1}return a}if(t&Node.DOCUMENT_POSITION_CONTAINS){if(f===null)return f=u.ownerDocument,u===f||u===f.documentElement||u===f.body;t:{for(f=n,n=y(n);f!==null;){if(!(f.tag!==5&&f.tag!==3&&f.tag!==27||f!==n&&f.alternate!==n)){f=!0;break t}f=f.return}f=!1}return f}return t&Node.DOCUMENT_POSITION_PRECEDING?((n=!!f)&&!(n=f===a)&&(n=G(a,f,I),n===null?n=!1:(m(n,!0,C,f,a),f=x,x=null,n=f!==null)),n):t&Node.DOCUMENT_POSITION_FOLLOWING?((n=!!f)&&!(n=f===s)&&(n=G(s,f,I),n===null?n=!1:(m(n,!0,N,f,s),f=x,z=x=null,n=f!==null)),n):!1}function $0(t,n){var a=t.ownerDocument.createRange();a.selectNodeContents(t),t=a.getBoundingClientRect(),window.scrollTo(window.scrollX+t.left,n?window.scrollY+t.top:window.scrollY+t.bottom-window.innerHeight)}ai.prototype.scrollIntoView=function(t){if(typeof t=="object")throw Error(r(566));var n=[];m(this._fragmentFiber.child,!1,Kh,n,void 0,void 0);var a=t!==!1;if(n.length===0){var s=b(this._fragmentFiber);if(s=a?s[1]||s[0]||y(this._fragmentFiber):s[0]||s[1],s===null)return;if(s.tag===6){t=S(s),$0(t,a);return}if(s=S(s),s.nodeType!==9){if(s.nodeType===11){a="host"in s?s.host:null,a!==null&&a.scrollIntoView(t);return}s.scrollIntoView(t)}}for(s=a?n.length-1:0;s!==(a?-1:n.length);){var u=n[s];u.tag===6?(u=S(u),$0(u,a)):S(u).scrollIntoView(t),s+=a?-1:1}};function FM(t,n){return t=S(t),tv(t,n),!1}function tv(t,n){t.reactFragments==null&&(t.reactFragments=new Set),t.reactFragments.add(n)}function ev(t,n){var a=n._eventListeners;if(a!==null)for(var s=0;s<a.length;s++){var u=a[s];t.addEventListener(u.type,u.attachedListener,Us(u.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){for(var _=0,E=0;E<wi.length;E++){var P=wi[E];(P.fragmentInstance!==n||P.observer!==f||P.instance!==t)&&(wi[_++]=P)}wi.length=_,f.observe(t)}),tv(t,n))}function HM(t,n){var a=n._eventListeners;if(a!==null)for(var s=0;s<a.length;s++){var u=a[s];t.removeEventListener(u.type,u.attachedListener,Us(u.optionsOrUseCapture))}t.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){typeof f.rootMargin=="string"?zM(n,f,t):f.unobserve(t)}),t.reactFragments!=null&&t.reactFragments.delete(n))}function Jh(t){var n=t.firstChild;for(n&&n.nodeType===10&&(n=n.nextSibling);n;){var a=n;switch(n=n.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":Jh(a),Da(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}t.removeChild(a)}}function GM(t,n,a,s){for(;t.nodeType===1;){var u=a;if(t.nodeName.toLowerCase()!==n.toLowerCase()){if(!s&&(t.nodeName!=="INPUT"||t.type!=="hidden"))break}else if(s){if(!t[Ca])switch(n){case"meta":if(!t.hasAttribute("itemprop"))break;return t;case"link":if(f=t.getAttribute("rel"),f==="stylesheet"&&t.hasAttribute("data-precedence"))break;if(f!==u.rel||t.getAttribute("href")!==(u.href==null||u.href===""?null:u.href)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin)||t.getAttribute("title")!==(u.title==null?null:u.title))break;return t;case"style":if(t.hasAttribute("data-precedence"))break;return t;case"script":if(f=t.getAttribute("src"),(f!==(u.src==null?null:u.src)||t.getAttribute("type")!==(u.type==null?null:u.type)||t.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin))&&f&&t.hasAttribute("async")&&!t.hasAttribute("itemprop"))break;return t;default:return t}}else if(n==="input"&&t.type==="hidden"){var f=u.name==null?null:""+u.name;if(u.type==="hidden"&&t.getAttribute("name")===f)return t}else return t;if(t=mi(t.nextSibling),t===null)break}return null}function VM(t,n,a){if(n==="")return null;for(;t.nodeType!==3;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!a||(t=mi(t.nextSibling),t===null))return null;return t}function nv(t,n){for(;t.nodeType!==8;)if((t.nodeType!==1||t.nodeName!=="INPUT"||t.type!=="hidden")&&!n||(t=mi(t.nextSibling),t===null))return null;return t}function $h(t){return t.data==="$?"||t.data==="$~"}function td(t){return t.data==="$!"||t.data==="$?"&&t.ownerDocument.readyState!=="loading"}function kM(t,n){var a=t.ownerDocument;if(t.data==="$~")t._reactRetry=n;else if(t.data!=="$?"||a.readyState!=="loading")n();else{var s=function(){n(),a.removeEventListener("DOMContentLoaded",s)};a.addEventListener("DOMContentLoaded",s),t._reactRetry=s}}function mi(t){for(;t!=null;t=t.nextSibling){var n=t.nodeType;if(n===1||n===3)break;if(n===8){if(n=t.data,n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"||n==="F!"||n==="F")break;if(n==="/$"||n==="/&")return null}}return t}var ed=null;function iv(t){t=t.nextSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="/$"||a==="/&"){if(n===0)return mi(t.nextSibling);n--}else a!=="$"&&a!=="$!"&&a!=="$?"&&a!=="$~"&&a!=="&"||n++}t=t.nextSibling}return null}function av(t){t=t.previousSibling;for(var n=0;t;){if(t.nodeType===8){var a=t.data;if(a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"){if(n===0)return t;n--}else a!=="/$"&&a!=="/&"||n++}t=t.previousSibling}return null}function jM(t,n){function a(){s=!0}if(t.ownerDocument.activeElement===t)return!0;var s=!1;try{t.ownerDocument.addEventListener("focus",a,!0),(t.focus||HTMLElement.prototype.focus).call(t,n)}finally{t.ownerDocument.removeEventListener("focus",a,!0)}return s}function XM(t){j0(function(){j0(function(n){return t(n)})})}function rv(t,n,a){switch(n=el(a),t){case"html":if(t=n.documentElement,!t)throw Error(r(452));return t;case"head":if(t=n.head,!t)throw Error(r(453));return t;case"body":if(t=n.body,!t)throw Error(r(454));return t;default:throw Error(r(451))}}function sv(t,n,a){for(var s in a){var u=a[s];a.hasOwnProperty(s)&&u!=null&&Ne(t,n,s,null,xM,u)}a.dangerouslySetInnerHTML!=null&&(t.textContent=""),t.onclick===Ii&&(t.onclick=null),Da(t)}function nd(t){for(var n=t.attributes;n.length;)t.removeAttributeNode(n[0]);Da(t)}var gi=new Map,ov=new Set;function nl(t){if(typeof t.getRootNode=="function"){var n=t.getRootNode();if(n.nodeType===9||n.nodeType===11)return n}return t.nodeType===9?t:t.ownerDocument}var da=V.d;V.d={f:WM,r:qM,D:YM,C:ZM,L:KM,m:QM,X:$M,S:JM,M:tE};function WM(){var t=da.f(),n=Nu();return t||n}function qM(t){var n=jn(t);n!==null&&n.tag===5&&n.type==="form"?ug(n):da.r(t)}var Ns=typeof document>"u"?null:document;function lv(t,n,a){var s=Ns;if(s&&typeof n=="string"&&n){var u=li(n);u='link[rel="'+t+'"][href="'+u+'"]',typeof a=="string"&&(u+='[crossorigin="'+a+'"]'),ov.has(u)||(ov.add(u),t={rel:t,crossOrigin:a,href:n},s.querySelector(u)===null&&(n=s.createElement("link"),Rn(n,"link",t),en(n),s.head.appendChild(n)))}}function YM(t){da.D(t),lv("dns-prefetch",t,null)}function ZM(t,n){da.C(t,n),lv("preconnect",t,n)}function KM(t,n,a){da.L(t,n,a);var s=Ns;if(s&&t&&n){var u='link[rel="preload"][as="'+li(n)+'"]';n==="image"&&a&&a.imageSrcSet?(u+='[imagesrcset="'+li(a.imageSrcSet)+'"]',typeof a.imageSizes=="string"&&(u+='[imagesizes="'+li(a.imageSizes)+'"]')):u+='[href="'+li(t)+'"]';var f=u;switch(n){case"style":f=Os(t);break;case"script":f=Ps(t)}if(!(gi.has(f)||(t=D({rel:"preload",href:n==="image"&&a&&a.imageSrcSet?void 0:t,as:n},a),gi.set(f,t),s.querySelector(u)!==null||n==="style"&&s.querySelector(il(f))||n==="script"&&s.querySelector(al(f))))){var _=s.createElement("link");Rn(_,"link",t),n==="style"&&(_[zi]=!0,_.onload=_.onerror=function(){Dl(_)}),en(_),s.head.appendChild(_)}}}function QM(t,n){da.m(t,n);var a=Ns;if(a&&t){var s=n&&typeof n.as=="string"?n.as:"script",u='link[rel="modulepreload"][as="'+li(s)+'"][href="'+li(t)+'"]',f=u;switch(s){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":f=Ps(t)}if(!gi.has(f)&&(t=D({rel:"modulepreload",href:t},n),gi.set(f,t),a.querySelector(u)===null)){switch(s){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(al(f)))return}s=a.createElement("link"),Rn(s,"link",t),en(s),a.head.appendChild(s)}}}function JM(t,n,a){da.S(t,n,a);var s=Ns;if(s&&t){var u=ln(s).hoistableStyles,f=Os(t);n=n||"default";var _=u.get(f);if(!_){var E={loading:0,preload:null};if(_=s.querySelector(il(f)))E.loading=5;else{t=D({rel:"stylesheet",href:t,"data-precedence":n},a),(a=gi.get(f))&&id(t,a);var P=_=s.createElement("link");en(P),Rn(P,"link",t),P._p=new Promise(function(q,rt){P.onload=q,P.onerror=rt}),P.addEventListener("load",function(){E.loading|=1}),P.addEventListener("error",function(){E.loading|=2}),E.loading|=4,Hu(_,n,s)}_={type:"stylesheet",instance:_,count:1,state:E},u.set(f,_)}}}function $M(t,n){da.X(t,n);var a=Ns;if(a&&t){var s=ln(a).hoistableScripts,u=Ps(t),f=s.get(u);f||(f=a.querySelector(al(u)),f||(t=D({src:t,async:!0},n),(n=gi.get(u))&&ad(t,n),f=a.createElement("script"),en(f),Rn(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},s.set(u,f))}}function tE(t,n){da.M(t,n);var a=Ns;if(a&&t){var s=ln(a).hoistableScripts,u=Ps(t),f=s.get(u);f||(f=a.querySelector(al(u)),f||(t=D({src:t,async:!0,type:"module"},n),(n=gi.get(u))&&ad(t,n),f=a.createElement("script"),en(f),Rn(f,"link",t),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},s.set(u,f))}}function uv(t,n,a,s){var u=(u=Oe.current)?nl(u):null;if(!u)throw Error(r(446));switch(t){case"meta":case"title":return null;case"style":return typeof a.precedence=="string"&&typeof a.href=="string"?(a=Os(a.href),n=ln(u).hoistableStyles,s=n.get(a),s||(s={type:"style",instance:null,count:0,state:null},n.set(a,s)),s):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href=="string"&&typeof a.precedence=="string"){t=Os(a.href);var f=ln(u).hoistableStyles,_=f.get(t);if(_||(u=u.ownerDocument||u,_={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},f.set(t,_),(f=u.querySelector(il(t)))?f._p||(_.instance=f,_.state.loading=5):(f=gi.get(t),f||(f={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},gi.set(t,f)),eE(u,t,f,_.state))),n&&s===null)throw Error(r(528,""));return _}if(n&&s!==null)throw Error(r(529,""));return null;case"script":return n=a.async,a=a.src,typeof a=="string"&&n&&typeof n!="function"&&typeof n!="symbol"?(a=Ps(a),n=ln(u).hoistableScripts,s=n.get(a),s||(s={type:"script",instance:null,count:0,state:null},n.set(a,s)),s):{type:"void",instance:null,count:0,state:null};default:throw Error(r(444,t))}}function Os(t){return'href="'+li(t)+'"'}function il(t){return'link[rel="stylesheet"]['+t+"]"}function cv(t){return D({},t,{"data-precedence":t.precedence,precedence:null})}function eE(t,n,a,s){if(n=t.querySelector('link[rel="preload"][as="style"]['+n+"]")){if(n[zi]!==!0){s.loading=1;return}}else n=t.createElement("link"),n[zi]=!0,n.onload=n.onerror=Dl.bind(null,n),Rn(n,"link",a),en(n),t.head.appendChild(n);s.preload=n,n.addEventListener("load",function(){return s.loading|=1}),n.addEventListener("error",function(){return s.loading|=2})}function Ps(t){return'[src="'+li(t)+'"]'}function al(t){return"script[async]"+t}function fv(t,n,a){if(n.count++,n.instance===null)switch(n.type){case"style":var s=t.querySelector('style[data-href~="'+li(a.href)+'"]');if(s)return n.instance=s,en(s),s;var u=D({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return s=(t.ownerDocument||t).createElement("style"),en(s),Rn(s,"style",u),Hu(s,a.precedence,t),n.instance=s;case"stylesheet":u=Os(a.href);var f=t.querySelector(il(u));if(f)return n.state.loading|=4,n.instance=f,en(f),f;s=cv(a),(u=gi.get(u))&&id(s,u),f=(t.ownerDocument||t).createElement("link"),en(f);var _=f;return _._p=new Promise(function(E,P){_.onload=E,_.onerror=P}),Rn(f,"link",s),n.state.loading|=4,Hu(f,a.precedence,t),n.instance=f;case"script":return f=Ps(a.src),(u=t.querySelector(al(f)))?(n.instance=u,en(u),u):(s=a,(u=gi.get(f))&&(s=D({},a),ad(s,u)),t=t.ownerDocument||t,u=t.createElement("script"),en(u),Rn(u,"link",s),t.head.appendChild(u),n.instance=u);case"void":return null;default:throw Error(r(443,n.type))}else n.type==="stylesheet"&&(n.state.loading&4)===0&&(s=n.instance,n.state.loading|=4,Hu(s,a.precedence,t));return n.instance}function Hu(t,n,a){for(var s=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),u=s.length?s[s.length-1]:null,f=u,_=0;_<s.length;_++){var E=s[_];if(E.dataset.precedence===n)f=E;else if(f!==u)break}f?f.parentNode.insertBefore(t,f.nextSibling):(n=a.nodeType===9?a.head:a,n.insertBefore(t,n.firstChild))}function id(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.title==null&&(t.title=n.title)}function ad(t,n){t.crossOrigin==null&&(t.crossOrigin=n.crossOrigin),t.referrerPolicy==null&&(t.referrerPolicy=n.referrerPolicy),t.integrity==null&&(t.integrity=n.integrity)}var Gu=null;function hv(t,n,a){if(Gu===null){var s=new Map,u=Gu=new Map;u.set(a,s)}else u=Gu,s=u.get(a),s||(s=new Map,u.set(a,s));if(s.has(t))return s;for(s.set(t,null),a=a.getElementsByTagName(t),u=0;u<a.length;u++){var f=a[u];if(!(f[Ca]||f[Ce]||t==="link"&&f.getAttribute("rel")==="stylesheet")&&f.namespaceURI!=="http://www.w3.org/2000/svg"){var _=f.getAttribute(n)||"";_=t+_;var E=s.get(_);E?E.push(f):s.set(_,[f])}}return s}function rd(t,n,a){t=t.ownerDocument||t,t.head.insertBefore(a,n==="title"?t.querySelector("head > title"):null)}function nE(t,n,a){if(a===1||n.itemProp!=null)return!1;switch(t){case"meta":case"title":return!0;case"style":if(typeof n.precedence!="string"||typeof n.href!="string"||n.href==="")break;return!0;case"link":if(typeof n.rel!="string"||typeof n.href!="string"||n.href===""||n.onLoad||n.onError)break;switch(n.rel){case"stylesheet":return t=n.disabled,typeof n.precedence=="string"&&t==null;default:return!0}case"script":if(n.async&&typeof n.async!="function"&&typeof n.async!="symbol"&&!n.onLoad&&!n.onError&&n.src&&typeof n.src=="string")return!0}return!1}function dv(t,n){return t==="img"&&n.src!=null&&n.src!==""&&n.onLoad==null&&n.loading!=="lazy"}function pv(t){return!(t.type==="stylesheet"&&(t.state.loading&3)===0)}function mv(t){return(t.width||100)*(t.height||100)*(typeof devicePixelRatio=="number"?devicePixelRatio:1)*.25}function gv(t,n){typeof n.decode=="function"&&(t.imgCount++,n.complete||(t.imgBytes+=mv(n),t.suspenseyImages.push(n)),t=rE.bind(t),n.decode().then(t,t))}function iE(t,n,a,s){if(a.type==="stylesheet"&&(typeof s.media!="string"||matchMedia(s.media).matches!==!1)&&(a.state.loading&4)===0){if(a.instance===null){var u=Os(s.href),f=n.querySelector(il(u));if(f){n=f._p,n!==null&&typeof n=="object"&&typeof n.then=="function"&&(t.count++,t=rl.bind(t),n.then(t,t)),a.state.loading|=4,a.instance=f,en(f);return}f=n.ownerDocument||n,s=cv(s),(u=gi.get(u))&&id(s,u),f=f.createElement("link"),en(f);var _=f;_._p=new Promise(function(E,P){_.onload=E,_.onerror=P}),Rn(f,"link",s),a.instance=f}t.stylesheets===null&&(t.stylesheets=new Map),t.stylesheets.set(a,n),(n=a.state.preload)&&(a.state.loading&3)===0&&(t.count++,a=rl.bind(t),n.addEventListener("load",a),n.addEventListener("error",a))}}var Vu=0;function aE(t,n){return t.stylesheets&&t.count===0&&ju(t,t.stylesheets),0<t.count||0<t.imgCount?function(a){var s=setTimeout(function(){if(t.stylesheets&&ju(t,t.stylesheets),t.unsuspend){var f=t.unsuspend;t.unsuspend=null,f()}},6e4+n);0<t.imgBytes&&Vu===0&&(Vu=62500*MM());var u=setTimeout(function(){if(t.waitingForImages=!1,t.count===0&&(t.stylesheets&&ju(t,t.stylesheets),t.unsuspend)){var f=t.unsuspend;t.unsuspend=null,f()}},(t.imgBytes>Vu?50:800)+n);return t.unsuspend=a,function(){t.unsuspend=null,clearTimeout(s),clearTimeout(u)}}:null}function vv(t){if(t.count===0&&(t.imgCount===0||!t.waitingForImages)){if(t.stylesheets)ju(t,t.stylesheets);else if(t.unsuspend){var n=t.unsuspend;t.unsuspend=null,n()}}}function rl(){this.count--,vv(this)}function rE(){this.imgCount--,vv(this)}var ku=null;function ju(t,n){t.stylesheets=null,t.unsuspend!==null&&(t.count++,ku=new Map,n.forEach(sE,t),ku=null,rl.call(t))}function sE(t,n){if(!(n.state.loading&4)){var a=ku.get(t);if(a)var s=a.get(null);else{a=new Map,ku.set(t,a);for(var u=t.querySelectorAll("link[data-precedence],style[data-precedence]"),f=0;f<u.length;f++){var _=u[f];(_.nodeName==="LINK"||_.getAttribute("media")!=="not all")&&(a.set(_.dataset.precedence,_),s=_)}s&&a.set(null,s)}u=n.instance,_=u.getAttribute("data-precedence"),f=a.get(_)||s,f===s&&a.set(null,u),a.set(_,u),this.count++,s=rl.bind(this),u.addEventListener("load",s),u.addEventListener("error",s),f?f.parentNode.insertBefore(u,f.nextSibling):(t=t.nodeType===9?t.head:t,t.insertBefore(u,t.firstChild)),n.state.loading|=4}}var zs={$$typeof:it,Provider:null,Consumer:null,_currentValue:Tt,_currentValue2:Tt,_threadCount:0};function oE(t,n,a,s,u,f,_,E,P){this.tag=1,this.containerInfo=t,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=lt(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=lt(0),this.hiddenUpdates=lt(null),this.identifierPrefix=s,this.onUncaughtError=u,this.onCaughtError=f,this.onRecoverableError=_,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=P,this.transitionTypes=null,this.incompleteTransitions=new Map}function _v(t,n,a,s,u,f,_,E,P,q,rt,yt){return t=new oE(t,n,a,_,P,q,rt,yt,E),n=1,f===!0&&(n|=24),f=Xn(3,null,null,n),t.current=f,f.stateNode=t,n=xf(),n.refCount++,t.pooledCache=n,n.refCount++,f.memoizedState={element:s,isDehydrated:a,cache:n},bf(f),t}function yv(t){return t?(t=ls,t):ls}function xv(t,n,a,s,u,f){u=yv(u),s.context===null?s.context=u:s.pendingContext=u,s=Fa(n),s.payload={element:a},f=f===void 0?null:f,f!==null&&(s.callback=f),a=Ha(t,s,n),a!==null&&(Zn(a,t,n),zo(a,t,n))}function Sv(t,n){if(t=t.memoizedState,t!==null&&t.dehydrated!==null){var a=t.retryLane;t.retryLane=a!==0&&a<n?a:n}}function sd(t,n){Sv(t,n),(t=t.alternate)&&Sv(t,n)}function Mv(t){if(t.tag===13||t.tag===31){var n=_r(t,67108864);n!==null&&Zn(n,t,67108864),sd(t,67108864)}}function Ev(t){if(t.tag===13||t.tag===31){var n=ii();n=ce(n);var a=_r(t,n);a!==null&&Zn(a,t,n),sd(t,n)}}var Is=!0;function lE(t,n,a,s){var u=bt.T;bt.T=null;var f=V.p;try{V.p=2,od(t,n,a,s)}finally{V.p=f,bt.T=u}}function uE(t,n,a,s){var u=bt.T;bt.T=null;var f=V.p;try{V.p=8,od(t,n,a,s)}finally{V.p=f,bt.T=u}}function od(t,n,a,s){if(Is){var u=ld(s);if(u===null)Vh(t,n,s,Xu,a),Tv(t,s);else if(fE(u,t,n,a,s))s.stopPropagation();else if(Tv(t,s),n&4&&-1<cE.indexOf(t)){for(;u!==null;){var f=jn(u);if(f!==null)switch(f.tag){case 3:if(f=f.stateNode,f.current.memoizedState.isDehydrated){var _=Ji(f.pendingLanes);if(_!==0){var E=f;for(E.pendingLanes|=2,E.entangledLanes|=2;_;){var P=1<<31-Dn(_);E.entanglements[1]|=P,_&=~P}qi(f),(we&6)===0&&(Du=k()+500,Jo(0))}}break;case 31:case 13:E=_r(f,2),E!==null&&Zn(E,f,2),Nu(),sd(f,2)}if(f=ld(s),f===null&&Vh(t,n,s,Xu,a),f===u)break;u=f}u!==null&&s.stopPropagation()}else Vh(t,n,s,null,a)}}function ld(t){return t=Wc(t),ud(t)}var Xu=null;function ud(t){if(Xu=null,t=Qe(t),t!==null){var n=c(t);if(n===null)t=null;else{var a=n.tag;if(a===13){if(t=d(n),t!==null)return t;t=null}else if(a===31){if(t=h(n),t!==null)return t;t=null}else if(a===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;t=null}else n!==t&&(t=null)}}return Xu=t,null}function bv(t){switch(t){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(Ft()){case dt:return 2;case Rt:return 8;case Ut:case de:return 32;case Ee:return 268435456;default:return 32}default:return 32}}var cd=!1,Ja=null,$a=null,tr=null,sl=new Map,ol=new Map,er=[],cE="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function Tv(t,n){switch(t){case"focusin":case"focusout":Ja=null;break;case"dragenter":case"dragleave":$a=null;break;case"mouseover":case"mouseout":tr=null;break;case"pointerover":case"pointerout":sl.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":ol.delete(n.pointerId)}}function ll(t,n,a,s,u,f){return t===null||t.nativeEvent!==f?(t={blockedOn:n,domEventName:a,eventSystemFlags:s,nativeEvent:f,targetContainers:[u]},n!==null&&(n=jn(n),n!==null&&Mv(n)),t):(t.eventSystemFlags|=s,n=t.targetContainers,u!==null&&n.indexOf(u)===-1&&n.push(u),t)}function fE(t,n,a,s,u){switch(n){case"focusin":return Ja=ll(Ja,t,n,a,s,u),!0;case"dragenter":return $a=ll($a,t,n,a,s,u),!0;case"mouseover":return tr=ll(tr,t,n,a,s,u),!0;case"pointerover":var f=u.pointerId;return sl.set(f,ll(sl.get(f)||null,t,n,a,s,u)),!0;case"gotpointercapture":return f=u.pointerId,ol.set(f,ll(ol.get(f)||null,t,n,a,s,u)),!0}return!1}function Av(t){var n=Qe(t.target);if(n!==null){var a=c(n);if(a!==null){if(n=a.tag,n===13){if(n=d(a),n!==null){t.blockedOn=n,ke(t.priority,function(){Ev(a)});return}}else if(n===31){if(n=h(a),n!==null){t.blockedOn=n,ke(t.priority,function(){Ev(a)});return}}else if(n===3&&a.stateNode.current.memoizedState.isDehydrated){t.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}t.blockedOn=null}function Wu(t){if(t.blockedOn!==null)return!1;for(var n=t.targetContainers;0<n.length;){var a=ld(t.nativeEvent);if(a===null){a=t.nativeEvent;var s=new a.constructor(a.type,a);Xc=s,a.target.dispatchEvent(s),Xc=null}else return n=jn(a),n!==null&&Mv(n),t.blockedOn=a,!1;n.shift()}return!0}function Rv(t,n,a){Wu(t)&&a.delete(n)}function hE(){cd=!1,Ja!==null&&Wu(Ja)&&(Ja=null),$a!==null&&Wu($a)&&($a=null),tr!==null&&Wu(tr)&&(tr=null),sl.forEach(Rv),ol.forEach(Rv)}function qu(t,n){t.blockedOn===n&&(t.blockedOn=null,cd||(cd=!0,o.unstable_scheduleCallback(o.unstable_NormalPriority,hE)))}var Yu=null;function wv(t){Yu!==t&&(Yu=t,o.unstable_scheduleCallback(o.unstable_NormalPriority,function(){Yu===t&&(Yu=null);for(var n=0;n<t.length;n+=3){var a=t[n],s=t[n+1],u=t[n+2];if(typeof s!="function"){if(ud(s||a)===null)continue;break}var f=jn(a);f!==null&&(t.splice(n,3),n-=3,Xf(f,{pending:!0,data:u,method:a.method,action:s},s,u))}}))}function Bs(t){function n(P){return qu(P,t)}Ja!==null&&qu(Ja,t),$a!==null&&qu($a,t),tr!==null&&qu(tr,t),sl.forEach(n),ol.forEach(n);for(var a=0;a<er.length;a++){var s=er[a];s.blockedOn===t&&(s.blockedOn=null)}for(;0<er.length&&(a=er[0],a.blockedOn===null);)Av(a),a.blockedOn===null&&er.shift();if(a=(t.ownerDocument||t).$$reactFormReplay,a!=null)for(s=0;s<a.length;s+=3){var u=a[s],f=a[s+1],_=u[We]||null;if(typeof f=="function")_||wv(a);else if(_){var E=null;if(f&&f.hasAttribute("formAction")){if(u=f,_=f[We]||null)E=_.formAction;else if(ud(u)!==null)continue}else E=_.action;typeof E=="function"?a[s+1]=E:(a.splice(s,3),s-=3),wv(a)}}}function Cv(){function t(f){f.canIntercept&&f.info==="react-transition"&&f.intercept({handler:function(){return new Promise(function(_){return u=_})},focusReset:"manual",scroll:"manual"})}function n(){u!==null&&(u(),u=null),s||setTimeout(a,20)}function a(){if(!s&&!navigation.transition){var f=navigation.currentEntry;f&&f.url!=null&&navigation.navigate(f.url,{state:f.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var s=!1,u=null;return navigation.addEventListener("navigate",t),navigation.addEventListener("navigatesuccess",n),navigation.addEventListener("navigateerror",n),setTimeout(a,100),function(){s=!0,navigation.removeEventListener("navigate",t),navigation.removeEventListener("navigatesuccess",n),navigation.removeEventListener("navigateerror",n),u!==null&&(u(),u=null)}}}function fd(t){this._internalRoot=t}Zu.prototype.render=fd.prototype.render=function(t){var n=this._internalRoot;if(n===null)throw Error(r(409));var a=n.current,s=ii();xv(a,s,t,n,null,null)},Zu.prototype.unmount=fd.prototype.unmount=function(){var t=this._internalRoot;if(t!==null){this._internalRoot=null;var n=t.containerInfo;xv(t.current,2,null,t,null,null),Nu(),n[Ie]=null}};function Zu(t){this._internalRoot=t}Zu.prototype.unstable_scheduleHydration=function(t){if(t){var n=oe();t={blockedOn:null,target:t,priority:n};for(var a=0;a<er.length&&n!==0&&n<er[a].priority;a++);er.splice(a,0,t),a===0&&Av(t)}};var Dv=e.version;if(Dv!=="19.3.1")throw Error(r(527,Dv,"19.3.1"));V.findDOMNode=function(t){var n=t._reactInternals;if(n===void 0)throw typeof t.render=="function"?Error(r(188)):(t=Object.keys(t).join(","),Error(r(268,t)));return t=g(n),t=t!==null?v(t):null,t=t===null?null:t.stateNode,t};var dE={bundleType:0,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:bt,reconcilerVersion:"19.3.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var Ku=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Ku.isDisabled&&Ku.supportsFiber)try{Ae=Ku.inject(dE),je=Ku}catch{}}return cl.createRoot=function(t,n){if(!l(t))throw Error(r(299));var a=!1,s="",u=yg,f=xg,_=Sg;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(s=n.identifierPrefix),n.onUncaughtError!==void 0&&(u=n.onUncaughtError),n.onCaughtError!==void 0&&(f=n.onCaughtError),n.onRecoverableError!==void 0&&(_=n.onRecoverableError)),n=_v(t,1,!1,null,null,a,s,null,u,f,_,Cv),t[Ie]=n.current,Gh(t),new fd(n)},cl.hydrateRoot=function(t,n,a){if(!l(t))throw Error(r(299));var s=!1,u="",f=yg,_=xg,E=Sg,P=null;return a!=null&&(a.unstable_strictMode===!0&&(s=!0),a.identifierPrefix!==void 0&&(u=a.identifierPrefix),a.onUncaughtError!==void 0&&(f=a.onUncaughtError),a.onCaughtError!==void 0&&(_=a.onCaughtError),a.onRecoverableError!==void 0&&(E=a.onRecoverableError),a.formState!==void 0&&(P=a.formState)),n=_v(t,1,!0,n,a??null,s,u,P,f,_,E,Cv),n.context=yv(null),a=n.current,s=ii(),s=ce(s),u=Fa(s),u.callback=null,Ha(a,u,s),a=s,n.current.lanes=a,mt(n,a),qi(n),t[Ie]=n.current,Gh(t),new Zu(n)},cl.version="19.3.1",cl}var Hv;function EE(){if(Hv)return pd.exports;Hv=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(e){console.error(e)}}return o(),pd.exports=ME(),pd.exports}var bE=EE();async function TE(o,e={},i){return window.__TAURI_INTERNALS__.invoke(o,e,i)}/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const AE=o=>o==null?void 0:o.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase();/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function RE(o,e,i=[]){if(e==null)throw new Error("[lucide]: iconNode is required when icon name is used");return{name:AE(o),size:24,node:e,...i.length>0?{aliases:i}:{}}}/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wE=o=>{let e="",i=!1;for(const r of o){if(r==="-"||r==="_"||r<=" "){i=e.length>0;continue}e.length===0?e+=r.toLowerCase():e+=i?r.toUpperCase():r,i=!1}return e};/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const CE=o=>{const e=wE(o);return e.charAt(0).toUpperCase()+e.slice(1)};/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tp=(...o)=>o.filter((e,i,r)=>!!e&&e.trim()!==""&&r.indexOf(e)===i).join(" ").trim();/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zr={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function _d(o){return o!=null}function DE(o,e={}){var y,M;const i=e.attributeNames??{},r=b=>i[b]??b,l=o.size??o.width??zr.width,c=o.size??o.height??zr.height,d=((y=o.aliases)==null?void 0:y.filter(b=>typeof b=="string"&&b.trim()!=="").map(b=>`lucide-${b}`))??[],h=[...o.name?[`lucide-${o.name}`]:[],...d],p=((M=e.className)==null?void 0:M.split(" ").filter(Boolean))??[],g=e.includeDefaultClasses===!1?tp(...p):tp("lucide",...h,...p),v=e.absoluteStrokeWidth?Number(e.strokeWidth??zr["stroke-width"])*Number(o.size??o.width??zr.width)/Number(e.size??e.width??zr.width):e.strokeWidth??zr["stroke-width"];return["svg",{...Object.entries(zr).reduce((b,[T,S])=>(b[r(T)]=S,b),{}),..."color"in e&&e.color&&{[r("stroke")]:e.color},..."size"in e&&_d(e.size)&&{[r("width")]:e.size,[r("height")]:e.size},..."width"in e&&_d(e.width)&&{[r("width")]:e.width},..."height"in e&&_d(e.height)&&{[r("height")]:e.height},[r("stroke-width")]:v,...g&&{[r("class")]:g},[r("viewBox")]:`0 0 ${l} ${c}`,...e.hasA11yProp===!1?{[r("aria-hidden")]:"true"}:{},..."attributes"in e&&e.attributes},o.node.map(b=>{const[T,S,x]=b,z=e.nonScalingStroke?{[r("vector-effect")]:"non-scaling-stroke",...S}:S;return x?[T,z,x]:[T,z]})]}/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function LE(o,e={}){return DE(o,{...e,attributeNames:{...e.attributeNames,class:"className","stroke-width":"strokeWidth","stroke-linecap":"strokeLinecap","stroke-linejoin":"strokeLinejoin","vector-effect":"vectorEffect"}})}/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const UE=o=>{for(const e in o)if(e.startsWith("aria-")||e==="role"||e==="title")return!0;return!1},NE=Pt.createContext({}),OE=()=>Pt.useContext(NE),PE=Pt.forwardRef(({color:o,size:e,width:i,height:r,strokeWidth:l,absoluteStrokeWidth:c,nonScalingStroke:d,className:h="",children:p,iconNode:g=[],icon:v={node:g,aliases:[],size:24},...m},y)=>{const{size:M=24,strokeWidth:b=2,absoluteStrokeWidth:T=!1,nonScalingStroke:S=!1,color:x="currentColor",className:z=""}=OE()??{},C=!!p||UE(m),[N,I,G=[]]=LE(v,{color:o??x,width:i??e??M,height:r??e??M,strokeWidth:l??b,absoluteStrokeWidth:c??T,nonScalingStroke:d??S,className:tp(z,h),hasA11yProp:C,attributes:m});return Pt.createElement(N,{ref:y,...I},[...G.map(([D,K])=>Pt.createElement(D,K)),...Array.isArray(p)?p:[p]])});/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function _n(o,e=[],i=[]){const r=typeof o=="string"?RE(o,e,i):o,l=Pt.forwardRef(({className:c,...d},h)=>Pt.createElement(PE,{ref:h,icon:r,className:c,...d}));return r.name&&(l.displayName=CE(r.name)),l}/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Sy={name:"arrow-left",size:24,node:[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]};Sy.node;const My=_n(Sy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ey={name:"arrow-right",size:24,node:[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]]};Ey.node;const zE=_n(Ey);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const by={name:"check",size:24,node:[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]};by.node;const Ty=_n(by);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ay={name:"chevron-right",size:24,node:[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]};Ay.node;const IE=_n(Ay);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ry={name:"copy",size:24,node:[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]};Ry.node;const BE=_n(Ry);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wy={name:"download",size:24,node:[["path",{d:"M12 15V3",key:"m9g1x1"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["path",{d:"m7 10 5 5 5-5",key:"brsn70"}]]};wy.node;const FE=_n(wy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Cy={name:"grid-2x2",size:24,node:[["path",{d:"M12 3v18",key:"108xh3"}],["path",{d:"M3 12h18",key:"1i2n21"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2",key:"h1oib"}]],aliases:["grid-2-x-2"]};Cy.node;const HE=_n(Cy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Dy={name:"image-off",size:24,node:[["line",{x1:"2",x2:"22",y1:"2",y2:"22",key:"a6p6uj"}],["path",{d:"M10.41 10.41a2 2 0 1 1-2.83-2.83",key:"1bzlo9"}],["line",{x1:"13.5",x2:"6",y1:"13.5",y2:"21",key:"1q0aeu"}],["line",{x1:"18",x2:"21",y1:"12",y2:"15",key:"5mozeu"}],["path",{d:"M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59",key:"mmje98"}],["path",{d:"M21 15V5a2 2 0 0 0-2-2H9",key:"43el77"}]]};Dy.node;const GE=_n(Dy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ly={name:"key-round",size:24,node:[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",key:"1s6t7t"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor",key:"w0ekpg"}]]};Ly.node;const Gv=_n(Ly);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uy={name:"layers",size:24,node:[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",key:"zw3jo"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",key:"1wduqc"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",key:"kqbvx6"}]],aliases:["layers-3"]};Uy.node;const VE=_n(Uy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ny={name:"plus",size:24,node:[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]};Ny.node;const Oy=_n(Ny);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Py={name:"redo-2",size:24,node:[["path",{d:"m15 14 5-5-5-5",key:"12vg1m"}],["path",{d:"M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13",key:"6uklza"}]]};Py.node;const kE=_n(Py);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zy={name:"refresh-cw",size:24,node:[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]};zy.node;const Vv=_n(zy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Iy={name:"rotate-ccw",size:24,node:[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]};Iy.node;const jE=_n(Iy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const By={name:"shirt",size:24,node:[["path",{d:"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z",key:"1wgbhj"}]]};By.node;const Fy=_n(By);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hy={name:"sun",size:24,node:[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]]};Hy.node;const XE=_n(Hy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gy={name:"triangles-centerline-dashed-horizontal",size:24,node:[["path",{d:"M10 12H8",key:"s88cx1"}],["path",{d:"M16 12h-2",key:"10asgb"}],["path",{d:"M22 12h-2",key:"14jgyd"}],["path",{d:"M4 12H2",key:"rhcxmi"}],["path",{d:"M7.298 20.288A1 1 0 008 22h8a1 1 0 00.703-1.712l-3.991-3.99a1 1 0 00-1.424-.001z",key:"15ue1v"}],["path",{d:"M7.298 3.712A1 1 0 018 2h8a1 1 0 01.703 1.712l-3.991 3.99a1 1 0 01-1.424.001z",key:"lzh03e"}]],aliases:["flip-horizontal-2"]};Gy.node;const WE=_n(Gy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vy={name:"undo-2",size:24,node:[["path",{d:"M9 14 4 9l5-5",key:"102s5s"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",key:"f3b9sd"}]]};Vy.node;const qE=_n(Vy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ky={name:"upload",size:24,node:[["path",{d:"M12 3v12",key:"1x0j5s"}],["path",{d:"m17 8-5-5-5 5",key:"7q97r8"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}]]};ky.node;const ep=_n(ky);function YE(o){return(o instanceof Error?o.message:String(o)).replace(new RegExp("(?<![\\w/.\\-])([Cc])ape(s?)\\b(?![/-])","g"),"$1loak$2")}function ZE({base:o,revision:e,allowRandom:i=!1,disabled:r=!1,request:l,showHeading:c=!0}){const[d,h]=Pt.useState([]),[p,g]=Pt.useState(""),[v,m]=Pt.useState("1"),[y,M]=Pt.useState(null),[b,T]=Pt.useState(null),[S,x]=Pt.useState(""),[z,C]=Pt.useState(!1),N=Pt.useRef(0),I=Pt.useRef(0);async function G(){const ct=++I.current,vt=await l(o);if(ct!==I.current)return;const et=vt.items;h(et),M(st=>et.some(it=>it.id===(st==null?void 0:st.id)&&(it.revokedAt||(it.usedCount??+!!it.claimedAt)>=(it.maxUses??1)))?null:st)}Pt.useEffect(()=>{const ct=++N.current;M(null),h([]),x(""),C(!1),T(null);const vt=()=>G().catch(st=>{N.current===ct&&x(String(st))});vt();const et=setInterval(()=>{document.hidden||vt()},15e3);return()=>{++N.current,++I.current,clearInterval(et)}},[o,e,l]);const D=async(ct,vt)=>{const et=N.current;T(ct),x("");try{await vt()}catch(st){et===N.current&&x(String(st))}finally{et===N.current&&T(null)}},K=Number(v),R=(p?/^[A-Z0-9]{1,32}$/.test(p):i&&K===1)&&Number.isInteger(K)&&K>=1&&K<=1e6,U=!!b||r;return Y.jsxs("section",{className:"cape-code-body","aria-label":"Redemption codes",children:[c&&Y.jsx("h3",{children:"Redemption codes"}),Y.jsxs("form",{className:"cape-code-form",onSubmit:ct=>{ct.preventDefault(),!(!R||U)&&D("generate",async()=>{const vt=await l(o,"POST",p?{expectedRevision:e,code:p,maxUses:K}:{expectedRevision:e});M(vt),C(!1),g(""),await G()})},children:[Y.jsxs("label",{children:["Code",Y.jsx("input",{value:p,onChange:ct=>g(ct.target.value.toUpperCase()),maxLength:32,pattern:"[A-Z0-9]+",placeholder:i?"Auto-generated":"e.g. CREATOR10",required:!i,disabled:U,autoComplete:"off",spellCheck:!1})]}),Y.jsxs("label",{children:["Use limit",Y.jsx("input",{type:"number",min:1,max:1e6,step:1,required:!0,value:v,disabled:U,onChange:ct=>m(ct.target.value)})]}),Y.jsxs("button",{type:"submit",disabled:U||!R,"aria-busy":b==="generate",children:[Y.jsx(Oy,{size:15}),b==="generate"?"Generating…":"Generate code"]})]}),y&&Y.jsxs("div",{className:"cape-code-fresh",children:[Y.jsxs("div",{children:[Y.jsx("small",{children:"Copy this code before leaving."}),Y.jsx("input",{"aria-label":"New redeem code",readOnly:!0,value:y.code,onFocus:ct=>ct.target.select()})]}),Y.jsxs("button",{"aria-label":"Copy redeem code",disabled:U,onClick:()=>D("copy",async()=>{await navigator.clipboard.writeText(y.code),C(!0)}),children:[z?Y.jsx(Ty,{size:16}):Y.jsx(BE,{size:16})," ",z?"Copied":"Copy"]})]}),d.length>0&&Y.jsx("div",{className:"cape-code-list","aria-label":"Generated codes",children:d.map(ct=>{const vt=ct.usedCount??+!!ct.claimedAt,et=ct.maxUses??1,st=ct.revokedAt?"Revoked":vt>=et?et===1?"Claimed":"Fully redeemed":"Available";return Y.jsxs("div",{className:"cape-code-row",children:[Y.jsxs("code",{children:["••••–",ct.suffix]}),Y.jsxs("span",{children:[vt.toLocaleString()," / ",et.toLocaleString()," used"]}),Y.jsx("small",{children:st}),st==="Available"&&Y.jsx("button",{disabled:U,onClick:()=>D(ct.id,async()=>{await l(o+"/"+ct.id+"/revoke","POST",{expectedRevision:e}),await G()}),children:"Revoke"})]},ct.id)})}),S&&Y.jsx("p",{role:"alert",className:"cape-code-error",children:S})]})}const bl="thumbnails",kv=256;let Qu;function jy(){return Qu||(Qu=new Promise((o,e)=>{const i=indexedDB.open("delight-admin-cape-previews",1);i.onupgradeneeded=()=>{i.result.createObjectStore(bl,{keyPath:"id"}).createIndex("savedAt","savedAt")},i.onsuccess=()=>{const r=i.result;r.onversionchange=()=>{r.close(),Qu=void 0},o(r)},i.onerror=()=>e(i.error)})),Qu}async function KE(o,e){try{const i=await jy();return await new Promise((r,l)=>{const c=i.transaction(bl).objectStore(bl).get(o);c.onsuccess=()=>{var d;return r(((d=c.result)==null?void 0:d.revision)===e?c.result.image:void 0)},c.onerror=()=>l(c.error)})}catch{return}}async function QE(o,e,i){try{const r=await jy();await new Promise((l,c)=>{const d=r.transaction(bl,"readwrite"),h=d.objectStore(bl);h.put({id:o,revision:e,image:i,savedAt:Date.now()});const p=h.count();p.onsuccess=()=>{if(p.result<=kv)return;const g=h.index("savedAt").getAllKeys(void 0,p.result-kv);g.onsuccess=()=>g.result.forEach(v=>h.delete(v))},d.oncomplete=()=>l(),d.onabort=()=>c(d.error)})}catch{}}const JE=[["all","All"],["shop","In Shop"],["code","Code-only"],["locker","Locker only"],["archived","Archived"]];function jv(o){return o.published?o.requiresCode?"code":o.shopListed===!1?"locker":"shop":"archived"}function $E(o){return jv(o)==="shop"&&o.featured?"Featured in Shop":JE.find(([e])=>e===jv(o))[1]}async function tb(o){const e=new Image;e.src="data:image/png;base64,"+o,await e.decode();const i=document.createElement("canvas");i.width=160,i.height=256;const r=i.getContext("2d"),l=e.width/64,c=e.height/32;return r.imageSmoothingEnabled=!1,r.drawImage(e,l,c,l*10,c*16,0,0,i.width,i.height),i.toDataURL()}function eb(o,e=""){const i=new Map,r=[];let l=0;function c(){l<2&&r.length&&r.shift()()}function d(h,p){return new Promise((g,v)=>{r.push(()=>{l++,o(h.id).then(async m=>{if(m.revision!==h.revision)throw Error("Cloak preview was updated");const y=await tb(m.texture);return await QE(p,h.revision,y),y}).then(g,v).finally(()=>{l--,c()})}),c()})}return h=>{const p=h.id+"/"+h.revision,g=i.get(p);if(g)return g;for(const y of i.keys())y.startsWith(h.id+"/")&&i.delete(y);const v=e?e+"/"+h.id:h.id,m=KE(v,h.revision).then(y=>y??d(h,v));return i.set(p,m),m.catch(()=>{i.get(p)===m&&i.delete(p)}),m}}function nb(o,e){return eb(async i=>{const{version:r,texture:l}=await o(i);return{revision:String(r),texture:l}},e)}function ib({cape:o,load:e,compact:i=!1}){const r=Pt.useRef(null),[l,c]=Pt.useState(null),[d,h]=Pt.useState(!1);return Pt.useEffect(()=>{if(!r.current)return;let p=!0;const g=new IntersectionObserver(v=>{v.some(m=>m.isIntersecting)&&(g.disconnect(),e(o).then(m=>{p&&c(m)},()=>{p&&h(!0)}))},{rootMargin:"140px"});return g.observe(r.current),()=>{p=!1,g.disconnect()}},[o.id,o.revision,e]),Y.jsx("div",{ref:r,className:i?"cape-library-art compact":"cape-library-art","data-state":l?"ready":d?"unavailable":"loading","aria-hidden":"true",children:l?Y.jsx("div",{className:"cape-library-object",children:Y.jsx("img",{src:l,alt:""})}):d?Y.jsx(GE,{size:i?15:22}):!i&&Y.jsx(Fy,{size:22})})}const Xy=[[31,0,9,1],[32,1,2,1],[34,2,8,1],[34,3,9,1],[35,4,9,1],[35,5,9,1],[35,6,9,1],[35,7,10,1],[35,8,10,1],[35,9,10,1],[35,10,10,1],[22,11,1,1],[36,11,10,1],[22,12,1,1],[36,12,10,1],[22,13,1,1],[36,13,10,1],[22,14,1,1],[36,14,10,1],[22,15,1,1],[36,15,10,1],[22,16,1,1],[37,16,9,1],[22,17,1,1],[37,17,9,1],[22,18,1,1],[37,18,9,1],[22,19,1,1],[38,19,8,1],[22,20,1,1],[38,20,8,1],[22,21,1,1],[39,21,7,1]];/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const pp="156",Fs={ROTATE:0,DOLLY:1,PAN:2},Hs={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},ab=0,Xv=1,rb=2,Wy=1,sb=2,xa=3,Zi=0,Kn=1,Mi=2,ba=0,uo=1,Wv=2,qv=3,Yv=4,ob=5,oo=100,lb=101,ub=102,Zv=103,Kv=104,cb=200,fb=201,hb=202,db=203,qy=204,Yy=205,pb=206,mb=207,gb=208,vb=209,_b=210,yb=0,xb=1,Sb=2,np=3,Mb=4,Eb=5,bb=6,Tb=7,Zy=0,Ab=1,Rb=2,ur=0,wb=1,Cb=2,Db=3,Lb=4,Ub=5,Ky=300,fo=301,ho=302,Cc=303,ip=304,Oc=306,ap=1e3,Ui=1001,rp=1002,$e=1003,Qv=1004,yd=1005,xi=1006,Nb=1007,Tl=1008,cr=1009,Ob=1010,Pb=1011,mp=1012,Qy=1013,lr=1014,Ma=1015,po=1016,Jy=1017,$y=1018,Xr=1020,zb=1021,Ni=1023,Ib=1024,Bb=1025,Wr=1026,mo=1027,Fb=1028,tx=1029,Hb=1030,ex=1031,nx=1033,xd=33776,Sd=33777,Md=33778,Ed=33779,Jv=35840,$v=35841,t_=35842,e_=35843,Gb=36196,n_=37492,i_=37496,a_=37808,r_=37809,s_=37810,o_=37811,l_=37812,u_=37813,c_=37814,f_=37815,h_=37816,d_=37817,p_=37818,m_=37819,g_=37820,v_=37821,bd=36492,__=36494,y_=36495,Vb=36283,x_=36284,S_=36285,M_=36286,ix=3e3,qr=3001,kb=3200,jb=3201,ax=0,Xb=1,Yr="",Ye="srgb",Ki="srgb-linear",Pc="display-p3",Td=7680,Wb=519,qb=512,Yb=513,Zb=514,Kb=515,Qb=516,Jb=517,$b=518,tT=519,sp=35044,E_="300 es",op=1035,Ea=2e3,Dc=2001;class Kr{addEventListener(e,i){this._listeners===void 0&&(this._listeners={});const r=this._listeners;r[e]===void 0&&(r[e]=[]),r[e].indexOf(i)===-1&&r[e].push(i)}hasEventListener(e,i){if(this._listeners===void 0)return!1;const r=this._listeners;return r[e]!==void 0&&r[e].indexOf(i)!==-1}removeEventListener(e,i){if(this._listeners===void 0)return;const l=this._listeners[e];if(l!==void 0){const c=l.indexOf(i);c!==-1&&l.splice(c,1)}}dispatchEvent(e){if(this._listeners===void 0)return;const r=this._listeners[e.type];if(r!==void 0){e.target=this;const l=r.slice(0);for(let c=0,d=l.length;c<d;c++)l[c].call(this,e);e.target=null}}}const Un=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Tc=Math.PI/180,lp=180/Math.PI;function fr(){const o=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(Un[o&255]+Un[o>>8&255]+Un[o>>16&255]+Un[o>>24&255]+"-"+Un[e&255]+Un[e>>8&255]+"-"+Un[e>>16&15|64]+Un[e>>24&255]+"-"+Un[i&63|128]+Un[i>>8&255]+"-"+Un[i>>16&255]+Un[i>>24&255]+Un[r&255]+Un[r>>8&255]+Un[r>>16&255]+Un[r>>24&255]).toLowerCase()}function kn(o,e,i){return Math.max(e,Math.min(i,o))}function eT(o,e){return(o%e+e)%e}function Ad(o,e,i){return(1-i)*o+i*e}function b_(o){return(o&o-1)===0&&o!==0}function up(o){return Math.pow(2,Math.floor(Math.log(o)/Math.LN2))}function Sa(o,e){switch(e.constructor){case Float32Array:return o;case Uint32Array:return o/4294967295;case Uint16Array:return o/65535;case Uint8Array:return o/255;case Int32Array:return Math.max(o/2147483647,-1);case Int16Array:return Math.max(o/32767,-1);case Int8Array:return Math.max(o/127,-1);default:throw new Error("Invalid component type.")}}function Fe(o,e){switch(e.constructor){case Float32Array:return o;case Uint32Array:return Math.round(o*4294967295);case Uint16Array:return Math.round(o*65535);case Uint8Array:return Math.round(o*255);case Int32Array:return Math.round(o*2147483647);case Int16Array:return Math.round(o*32767);case Int8Array:return Math.round(o*127);default:throw new Error("Invalid component type.")}}const nT={DEG2RAD:Tc};class Yt{constructor(e=0,i=0){Yt.prototype.isVector2=!0,this.x=e,this.y=i}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,i){return this.x=e,this.y=i,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){const i=this.x,r=this.y,l=e.elements;return this.x=l[0]*i+l[3]*r+l[6],this.y=l[1]*i+l[4]*r+l[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,i){return this.x=Math.max(e.x,Math.min(i.x,this.x)),this.y=Math.max(e.y,Math.min(i.y,this.y)),this}clampScalar(e,i){return this.x=Math.max(e,Math.min(i,this.x)),this.y=Math.max(e,Math.min(i,this.y)),this}clampLength(e,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(Math.max(e,Math.min(i,r)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const r=this.dot(e)/i;return Math.acos(kn(r,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,r=this.y-e.y;return i*i+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this}lerpVectors(e,i,r){return this.x=e.x+(i.x-e.x)*r,this.y=e.y+(i.y-e.y)*r,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this}rotateAround(e,i){const r=Math.cos(i),l=Math.sin(i),c=this.x-e.x,d=this.y-e.y;return this.x=c*r-d*l+e.x,this.y=c*l+d*r+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class ge{constructor(e,i,r,l,c,d,h,p,g){ge.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,i,r,l,c,d,h,p,g)}set(e,i,r,l,c,d,h,p,g){const v=this.elements;return v[0]=e,v[1]=l,v[2]=h,v[3]=i,v[4]=c,v[5]=p,v[6]=r,v[7]=d,v[8]=g,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){const i=this.elements,r=e.elements;return i[0]=r[0],i[1]=r[1],i[2]=r[2],i[3]=r[3],i[4]=r[4],i[5]=r[5],i[6]=r[6],i[7]=r[7],i[8]=r[8],this}extractBasis(e,i,r){return e.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),r.setFromMatrix3Column(this,2),this}setFromMatrix4(e){const i=e.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const r=e.elements,l=i.elements,c=this.elements,d=r[0],h=r[3],p=r[6],g=r[1],v=r[4],m=r[7],y=r[2],M=r[5],b=r[8],T=l[0],S=l[3],x=l[6],z=l[1],C=l[4],N=l[7],I=l[2],G=l[5],D=l[8];return c[0]=d*T+h*z+p*I,c[3]=d*S+h*C+p*G,c[6]=d*x+h*N+p*D,c[1]=g*T+v*z+m*I,c[4]=g*S+v*C+m*G,c[7]=g*x+v*N+m*D,c[2]=y*T+M*z+b*I,c[5]=y*S+M*C+b*G,c[8]=y*x+M*N+b*D,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[3]*=e,i[6]*=e,i[1]*=e,i[4]*=e,i[7]*=e,i[2]*=e,i[5]*=e,i[8]*=e,this}determinant(){const e=this.elements,i=e[0],r=e[1],l=e[2],c=e[3],d=e[4],h=e[5],p=e[6],g=e[7],v=e[8];return i*d*v-i*h*g-r*c*v+r*h*p+l*c*g-l*d*p}invert(){const e=this.elements,i=e[0],r=e[1],l=e[2],c=e[3],d=e[4],h=e[5],p=e[6],g=e[7],v=e[8],m=v*d-h*g,y=h*p-v*c,M=g*c-d*p,b=i*m+r*y+l*M;if(b===0)return this.set(0,0,0,0,0,0,0,0,0);const T=1/b;return e[0]=m*T,e[1]=(l*g-v*r)*T,e[2]=(h*r-l*d)*T,e[3]=y*T,e[4]=(v*i-l*p)*T,e[5]=(l*c-h*i)*T,e[6]=M*T,e[7]=(r*p-g*i)*T,e[8]=(d*i-r*c)*T,this}transpose(){let e;const i=this.elements;return e=i[1],i[1]=i[3],i[3]=e,e=i[2],i[2]=i[6],i[6]=e,e=i[5],i[5]=i[7],i[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){const i=this.elements;return e[0]=i[0],e[1]=i[3],e[2]=i[6],e[3]=i[1],e[4]=i[4],e[5]=i[7],e[6]=i[2],e[7]=i[5],e[8]=i[8],this}setUvTransform(e,i,r,l,c,d,h){const p=Math.cos(c),g=Math.sin(c);return this.set(r*p,r*g,-r*(p*d+g*h)+d+e,-l*g,l*p,-l*(-g*d+p*h)+h+i,0,0,1),this}scale(e,i){return this.premultiply(Rd.makeScale(e,i)),this}rotate(e){return this.premultiply(Rd.makeRotation(-e)),this}translate(e,i){return this.premultiply(Rd.makeTranslation(e,i)),this}makeTranslation(e,i){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,i,0,0,1),this}makeRotation(e){const i=Math.cos(e),r=Math.sin(e);return this.set(i,-r,0,r,i,0,0,0,1),this}makeScale(e,i){return this.set(e,0,0,0,i,0,0,0,1),this}equals(e){const i=this.elements,r=e.elements;for(let l=0;l<9;l++)if(i[l]!==r[l])return!1;return!0}fromArray(e,i=0){for(let r=0;r<9;r++)this.elements[r]=e[r+i];return this}toArray(e=[],i=0){const r=this.elements;return e[i]=r[0],e[i+1]=r[1],e[i+2]=r[2],e[i+3]=r[3],e[i+4]=r[4],e[i+5]=r[5],e[i+6]=r[6],e[i+7]=r[7],e[i+8]=r[8],e}clone(){return new this.constructor().fromArray(this.elements)}}const Rd=new ge;function rx(o){for(let e=o.length-1;e>=0;--e)if(o[e]>=65535)return!0;return!1}function Lc(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}function iT(){const o=Lc("canvas");return o.style.display="block",o}const T_={};function Ml(o){o in T_||(T_[o]=!0,console.warn(o))}function co(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function wd(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}const aT=new ge().fromArray([.8224621,.0331941,.0170827,.177538,.9668058,.0723974,-1e-7,1e-7,.9105199]),rT=new ge().fromArray([1.2249401,-.0420569,-.0196376,-.2249404,1.0420571,-.0786361,1e-7,0,1.0982735]);function sT(o){return o.convertSRGBToLinear().applyMatrix3(rT)}function oT(o){return o.applyMatrix3(aT).convertLinearToSRGB()}const lT={[Ki]:o=>o,[Ye]:o=>o.convertSRGBToLinear(),[Pc]:sT},uT={[Ki]:o=>o,[Ye]:o=>o.convertLinearToSRGB(),[Pc]:oT},yi={enabled:!0,get legacyMode(){return console.warn("THREE.ColorManagement: .legacyMode=false renamed to .enabled=true in r150."),!this.enabled},set legacyMode(o){console.warn("THREE.ColorManagement: .legacyMode=false renamed to .enabled=true in r150."),this.enabled=!o},get workingColorSpace(){return Ki},set workingColorSpace(o){console.warn("THREE.ColorManagement: .workingColorSpace is readonly.")},convert:function(o,e,i){if(this.enabled===!1||e===i||!e||!i)return o;const r=lT[e],l=uT[i];if(r===void 0||l===void 0)throw new Error(`Unsupported color space conversion, "${e}" to "${i}".`);return l(r(o))},fromWorkingColorSpace:function(o,e){return this.convert(o,this.workingColorSpace,e)},toWorkingColorSpace:function(o,e){return this.convert(o,e,this.workingColorSpace)}};let Gs;class sx{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let i;if(e instanceof HTMLCanvasElement)i=e;else{Gs===void 0&&(Gs=Lc("canvas")),Gs.width=e.width,Gs.height=e.height;const r=Gs.getContext("2d");e instanceof ImageData?r.putImageData(e,0,0):r.drawImage(e,0,0,e.width,e.height),i=Gs}return i.width>2048||i.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),i.toDataURL("image/jpeg",.6)):i.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){const i=Lc("canvas");i.width=e.width,i.height=e.height;const r=i.getContext("2d");r.drawImage(e,0,0,e.width,e.height);const l=r.getImageData(0,0,e.width,e.height),c=l.data;for(let d=0;d<c.length;d++)c[d]=co(c[d]/255)*255;return r.putImageData(l,0,0),i}else if(e.data){const i=e.data.slice(0);for(let r=0;r<i.length;r++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[r]=Math.floor(co(i[r]/255)*255):i[r]=co(i[r]);return{data:i,width:e.width,height:e.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}}let cT=0;class ox{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:cT++}),this.uuid=fr(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.images[this.uuid]!==void 0)return e.images[this.uuid];const r={uuid:this.uuid,url:""},l=this.data;if(l!==null){let c;if(Array.isArray(l)){c=[];for(let d=0,h=l.length;d<h;d++)l[d].isDataTexture?c.push(Cd(l[d].image)):c.push(Cd(l[d]))}else c=Cd(l);r.url=c}return i||(e.images[this.uuid]=r),r}}function Cd(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?sx.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let fT=0;class On extends Kr{constructor(e=On.DEFAULT_IMAGE,i=On.DEFAULT_MAPPING,r=Ui,l=Ui,c=xi,d=Tl,h=Ni,p=cr,g=On.DEFAULT_ANISOTROPY,v=Yr){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:fT++}),this.uuid=fr(),this.name="",this.source=new ox(e),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=r,this.wrapT=l,this.magFilter=c,this.minFilter=d,this.anisotropy=g,this.format=h,this.internalFormat=null,this.type=p,this.offset=new Yt(0,0),this.repeat=new Yt(1,1),this.center=new Yt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ge,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof v=="string"?this.colorSpace=v:(Ml("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=v===qr?Ye:Yr),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){const i=e===void 0||typeof e=="string";if(!i&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];const r={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(r.userData=this.userData),i||(e.textures[this.uuid]=r),r}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Ky)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case ap:e.x=e.x-Math.floor(e.x);break;case Ui:e.x=e.x<0?0:1;break;case rp:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case ap:e.y=e.y-Math.floor(e.y);break;case Ui:e.y=e.y<0?0:1;break;case rp:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Ml("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Ye?qr:ix}set encoding(e){Ml("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===qr?Ye:Yr}}On.DEFAULT_IMAGE=null;On.DEFAULT_MAPPING=Ky;On.DEFAULT_ANISOTROPY=1;class Ze{constructor(e=0,i=0,r=0,l=1){Ze.prototype.isVector4=!0,this.x=e,this.y=i,this.z=r,this.w=l}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,i,r,l){return this.x=e,this.y=i,this.z=r,this.w=l,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this.w=e.w+i.w,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this.w+=e.w*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this.w=e.w-i.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){const i=this.x,r=this.y,l=this.z,c=this.w,d=e.elements;return this.x=d[0]*i+d[4]*r+d[8]*l+d[12]*c,this.y=d[1]*i+d[5]*r+d[9]*l+d[13]*c,this.z=d[2]*i+d[6]*r+d[10]*l+d[14]*c,this.w=d[3]*i+d[7]*r+d[11]*l+d[15]*c,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);const i=Math.sqrt(1-e.w*e.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/i,this.y=e.y/i,this.z=e.z/i),this}setAxisAngleFromRotationMatrix(e){let i,r,l,c;const p=e.elements,g=p[0],v=p[4],m=p[8],y=p[1],M=p[5],b=p[9],T=p[2],S=p[6],x=p[10];if(Math.abs(v-y)<.01&&Math.abs(m-T)<.01&&Math.abs(b-S)<.01){if(Math.abs(v+y)<.1&&Math.abs(m+T)<.1&&Math.abs(b+S)<.1&&Math.abs(g+M+x-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;const C=(g+1)/2,N=(M+1)/2,I=(x+1)/2,G=(v+y)/4,D=(m+T)/4,K=(b+S)/4;return C>N&&C>I?C<.01?(r=0,l=.707106781,c=.707106781):(r=Math.sqrt(C),l=G/r,c=D/r):N>I?N<.01?(r=.707106781,l=0,c=.707106781):(l=Math.sqrt(N),r=G/l,c=K/l):I<.01?(r=.707106781,l=.707106781,c=0):(c=Math.sqrt(I),r=D/c,l=K/c),this.set(r,l,c,i),this}let z=Math.sqrt((S-b)*(S-b)+(m-T)*(m-T)+(y-v)*(y-v));return Math.abs(z)<.001&&(z=1),this.x=(S-b)/z,this.y=(m-T)/z,this.z=(y-v)/z,this.w=Math.acos((g+M+x-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,i){return this.x=Math.max(e.x,Math.min(i.x,this.x)),this.y=Math.max(e.y,Math.min(i.y,this.y)),this.z=Math.max(e.z,Math.min(i.z,this.z)),this.w=Math.max(e.w,Math.min(i.w,this.w)),this}clampScalar(e,i){return this.x=Math.max(e,Math.min(i,this.x)),this.y=Math.max(e,Math.min(i,this.y)),this.z=Math.max(e,Math.min(i,this.z)),this.w=Math.max(e,Math.min(i,this.w)),this}clampLength(e,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(Math.max(e,Math.min(i,r)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this.w+=(e.w-this.w)*i,this}lerpVectors(e,i,r){return this.x=e.x+(i.x-e.x)*r,this.y=e.y+(i.y-e.y)*r,this.z=e.z+(i.z-e.z)*r,this.w=e.w+(i.w-e.w)*r,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this.w=e[i+3],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e[i+3]=this.w,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this.w=e.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class hT extends Kr{constructor(e=1,i=1,r={}){super(),this.isRenderTarget=!0,this.width=e,this.height=i,this.depth=1,this.scissor=new Ze(0,0,e,i),this.scissorTest=!1,this.viewport=new Ze(0,0,e,i);const l={width:e,height:i,depth:1};r.encoding!==void 0&&(Ml("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),r.colorSpace=r.encoding===qr?Ye:Yr),this.texture=new On(l,r.mapping,r.wrapS,r.wrapT,r.magFilter,r.minFilter,r.format,r.type,r.anisotropy,r.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=r.generateMipmaps!==void 0?r.generateMipmaps:!1,this.texture.internalFormat=r.internalFormat!==void 0?r.internalFormat:null,this.texture.minFilter=r.minFilter!==void 0?r.minFilter:xi,this.depthBuffer=r.depthBuffer!==void 0?r.depthBuffer:!0,this.stencilBuffer=r.stencilBuffer!==void 0?r.stencilBuffer:!1,this.depthTexture=r.depthTexture!==void 0?r.depthTexture:null,this.samples=r.samples!==void 0?r.samples:0}setSize(e,i,r=1){(this.width!==e||this.height!==i||this.depth!==r)&&(this.width=e,this.height=i,this.depth=r,this.texture.image.width=e,this.texture.image.height=i,this.texture.image.depth=r,this.dispose()),this.viewport.set(0,0,e,i),this.scissor.set(0,0,e,i)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;const i=Object.assign({},e.texture.image);return this.texture.source=new ox(i),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Aa extends hT{constructor(e=1,i=1,r={}){super(e,i,r),this.isWebGLRenderTarget=!0}}class lx extends On{constructor(e=null,i=1,r=1,l=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:i,height:r,depth:l},this.magFilter=$e,this.minFilter=$e,this.wrapR=Ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class dT extends On{constructor(e=null,i=1,r=1,l=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:i,height:r,depth:l},this.magFilter=$e,this.minFilter=$e,this.wrapR=Ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Zr{constructor(e=0,i=0,r=0,l=1){this.isQuaternion=!0,this._x=e,this._y=i,this._z=r,this._w=l}static slerpFlat(e,i,r,l,c,d,h){let p=r[l+0],g=r[l+1],v=r[l+2],m=r[l+3];const y=c[d+0],M=c[d+1],b=c[d+2],T=c[d+3];if(h===0){e[i+0]=p,e[i+1]=g,e[i+2]=v,e[i+3]=m;return}if(h===1){e[i+0]=y,e[i+1]=M,e[i+2]=b,e[i+3]=T;return}if(m!==T||p!==y||g!==M||v!==b){let S=1-h;const x=p*y+g*M+v*b+m*T,z=x>=0?1:-1,C=1-x*x;if(C>Number.EPSILON){const I=Math.sqrt(C),G=Math.atan2(I,x*z);S=Math.sin(S*G)/I,h=Math.sin(h*G)/I}const N=h*z;if(p=p*S+y*N,g=g*S+M*N,v=v*S+b*N,m=m*S+T*N,S===1-h){const I=1/Math.sqrt(p*p+g*g+v*v+m*m);p*=I,g*=I,v*=I,m*=I}}e[i]=p,e[i+1]=g,e[i+2]=v,e[i+3]=m}static multiplyQuaternionsFlat(e,i,r,l,c,d){const h=r[l],p=r[l+1],g=r[l+2],v=r[l+3],m=c[d],y=c[d+1],M=c[d+2],b=c[d+3];return e[i]=h*b+v*m+p*M-g*y,e[i+1]=p*b+v*y+g*m-h*M,e[i+2]=g*b+v*M+h*y-p*m,e[i+3]=v*b-h*m-p*y-g*M,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,i,r,l){return this._x=e,this._y=i,this._z=r,this._w=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,i){const r=e._x,l=e._y,c=e._z,d=e._order,h=Math.cos,p=Math.sin,g=h(r/2),v=h(l/2),m=h(c/2),y=p(r/2),M=p(l/2),b=p(c/2);switch(d){case"XYZ":this._x=y*v*m+g*M*b,this._y=g*M*m-y*v*b,this._z=g*v*b+y*M*m,this._w=g*v*m-y*M*b;break;case"YXZ":this._x=y*v*m+g*M*b,this._y=g*M*m-y*v*b,this._z=g*v*b-y*M*m,this._w=g*v*m+y*M*b;break;case"ZXY":this._x=y*v*m-g*M*b,this._y=g*M*m+y*v*b,this._z=g*v*b+y*M*m,this._w=g*v*m-y*M*b;break;case"ZYX":this._x=y*v*m-g*M*b,this._y=g*M*m+y*v*b,this._z=g*v*b-y*M*m,this._w=g*v*m+y*M*b;break;case"YZX":this._x=y*v*m+g*M*b,this._y=g*M*m+y*v*b,this._z=g*v*b-y*M*m,this._w=g*v*m-y*M*b;break;case"XZY":this._x=y*v*m-g*M*b,this._y=g*M*m-y*v*b,this._z=g*v*b+y*M*m,this._w=g*v*m+y*M*b;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+d)}return i!==!1&&this._onChangeCallback(),this}setFromAxisAngle(e,i){const r=i/2,l=Math.sin(r);return this._x=e.x*l,this._y=e.y*l,this._z=e.z*l,this._w=Math.cos(r),this._onChangeCallback(),this}setFromRotationMatrix(e){const i=e.elements,r=i[0],l=i[4],c=i[8],d=i[1],h=i[5],p=i[9],g=i[2],v=i[6],m=i[10],y=r+h+m;if(y>0){const M=.5/Math.sqrt(y+1);this._w=.25/M,this._x=(v-p)*M,this._y=(c-g)*M,this._z=(d-l)*M}else if(r>h&&r>m){const M=2*Math.sqrt(1+r-h-m);this._w=(v-p)/M,this._x=.25*M,this._y=(l+d)/M,this._z=(c+g)/M}else if(h>m){const M=2*Math.sqrt(1+h-r-m);this._w=(c-g)/M,this._x=(l+d)/M,this._y=.25*M,this._z=(p+v)/M}else{const M=2*Math.sqrt(1+m-r-h);this._w=(d-l)/M,this._x=(c+g)/M,this._y=(p+v)/M,this._z=.25*M}return this._onChangeCallback(),this}setFromUnitVectors(e,i){let r=e.dot(i)+1;return r<Number.EPSILON?(r=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=r):(this._x=0,this._y=-e.z,this._z=e.y,this._w=r)):(this._x=e.y*i.z-e.z*i.y,this._y=e.z*i.x-e.x*i.z,this._z=e.x*i.y-e.y*i.x,this._w=r),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(kn(this.dot(e),-1,1)))}rotateTowards(e,i){const r=this.angleTo(e);if(r===0)return this;const l=Math.min(1,i/r);return this.slerp(e,l),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,i){const r=e._x,l=e._y,c=e._z,d=e._w,h=i._x,p=i._y,g=i._z,v=i._w;return this._x=r*v+d*h+l*g-c*p,this._y=l*v+d*p+c*h-r*g,this._z=c*v+d*g+r*p-l*h,this._w=d*v-r*h-l*p-c*g,this._onChangeCallback(),this}slerp(e,i){if(i===0)return this;if(i===1)return this.copy(e);const r=this._x,l=this._y,c=this._z,d=this._w;let h=d*e._w+r*e._x+l*e._y+c*e._z;if(h<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,h=-h):this.copy(e),h>=1)return this._w=d,this._x=r,this._y=l,this._z=c,this;const p=1-h*h;if(p<=Number.EPSILON){const M=1-i;return this._w=M*d+i*this._w,this._x=M*r+i*this._x,this._y=M*l+i*this._y,this._z=M*c+i*this._z,this.normalize(),this._onChangeCallback(),this}const g=Math.sqrt(p),v=Math.atan2(g,h),m=Math.sin((1-i)*v)/g,y=Math.sin(i*v)/g;return this._w=d*m+this._w*y,this._x=r*m+this._x*y,this._y=l*m+this._y*y,this._z=c*m+this._z*y,this._onChangeCallback(),this}slerpQuaternions(e,i,r){return this.copy(e).slerp(i,r)}random(){const e=Math.random(),i=Math.sqrt(1-e),r=Math.sqrt(e),l=2*Math.PI*Math.random(),c=2*Math.PI*Math.random();return this.set(i*Math.cos(l),r*Math.sin(c),r*Math.cos(c),i*Math.sin(l))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,i=0){return this._x=e[i],this._y=e[i+1],this._z=e[i+2],this._w=e[i+3],this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._w,e}fromBufferAttribute(e,i){return this._x=e.getX(i),this._y=e.getY(i),this._z=e.getZ(i),this._w=e.getW(i),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class Q{constructor(e=0,i=0,r=0){Q.prototype.isVector3=!0,this.x=e,this.y=i,this.z=r}set(e,i,r){return r===void 0&&(r=this.z),this.x=e,this.y=i,this.z=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,i){switch(e){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,i){return this.x=e.x+i.x,this.y=e.y+i.y,this.z=e.z+i.z,this}addScaledVector(e,i){return this.x+=e.x*i,this.y+=e.y*i,this.z+=e.z*i,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,i){return this.x=e.x-i.x,this.y=e.y-i.y,this.z=e.z-i.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,i){return this.x=e.x*i.x,this.y=e.y*i.y,this.z=e.z*i.z,this}applyEuler(e){return this.applyQuaternion(A_.setFromEuler(e))}applyAxisAngle(e,i){return this.applyQuaternion(A_.setFromAxisAngle(e,i))}applyMatrix3(e){const i=this.x,r=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[3]*r+c[6]*l,this.y=c[1]*i+c[4]*r+c[7]*l,this.z=c[2]*i+c[5]*r+c[8]*l,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){const i=this.x,r=this.y,l=this.z,c=e.elements,d=1/(c[3]*i+c[7]*r+c[11]*l+c[15]);return this.x=(c[0]*i+c[4]*r+c[8]*l+c[12])*d,this.y=(c[1]*i+c[5]*r+c[9]*l+c[13])*d,this.z=(c[2]*i+c[6]*r+c[10]*l+c[14])*d,this}applyQuaternion(e){const i=this.x,r=this.y,l=this.z,c=e.x,d=e.y,h=e.z,p=e.w,g=p*i+d*l-h*r,v=p*r+h*i-c*l,m=p*l+c*r-d*i,y=-c*i-d*r-h*l;return this.x=g*p+y*-c+v*-h-m*-d,this.y=v*p+y*-d+m*-c-g*-h,this.z=m*p+y*-h+g*-d-v*-c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){const i=this.x,r=this.y,l=this.z,c=e.elements;return this.x=c[0]*i+c[4]*r+c[8]*l,this.y=c[1]*i+c[5]*r+c[9]*l,this.z=c[2]*i+c[6]*r+c[10]*l,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,i){return this.x=Math.max(e.x,Math.min(i.x,this.x)),this.y=Math.max(e.y,Math.min(i.y,this.y)),this.z=Math.max(e.z,Math.min(i.z,this.z)),this}clampScalar(e,i){return this.x=Math.max(e,Math.min(i,this.x)),this.y=Math.max(e,Math.min(i,this.y)),this.z=Math.max(e,Math.min(i,this.z)),this}clampLength(e,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(Math.max(e,Math.min(i,r)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,i){return this.x+=(e.x-this.x)*i,this.y+=(e.y-this.y)*i,this.z+=(e.z-this.z)*i,this}lerpVectors(e,i,r){return this.x=e.x+(i.x-e.x)*r,this.y=e.y+(i.y-e.y)*r,this.z=e.z+(i.z-e.z)*r,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,i){const r=e.x,l=e.y,c=e.z,d=i.x,h=i.y,p=i.z;return this.x=l*p-c*h,this.y=c*d-r*p,this.z=r*h-l*d,this}projectOnVector(e){const i=e.lengthSq();if(i===0)return this.set(0,0,0);const r=e.dot(this)/i;return this.copy(e).multiplyScalar(r)}projectOnPlane(e){return Dd.copy(this).projectOnVector(e),this.sub(Dd)}reflect(e){return this.sub(Dd.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){const i=Math.sqrt(this.lengthSq()*e.lengthSq());if(i===0)return Math.PI/2;const r=this.dot(e)/i;return Math.acos(kn(r,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){const i=this.x-e.x,r=this.y-e.y,l=this.z-e.z;return i*i+r*r+l*l}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,i,r){const l=Math.sin(i)*e;return this.x=l*Math.sin(r),this.y=Math.cos(i)*e,this.z=l*Math.cos(r),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,i,r){return this.x=e*Math.sin(i),this.y=r,this.z=e*Math.cos(i),this}setFromMatrixPosition(e){const i=e.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(e){const i=this.setFromMatrixColumn(e,0).length(),r=this.setFromMatrixColumn(e,1).length(),l=this.setFromMatrixColumn(e,2).length();return this.x=i,this.y=r,this.z=l,this}setFromMatrixColumn(e,i){return this.fromArray(e.elements,i*4)}setFromMatrix3Column(e,i){return this.fromArray(e.elements,i*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,i=0){return this.x=e[i],this.y=e[i+1],this.z=e[i+2],this}toArray(e=[],i=0){return e[i]=this.x,e[i+1]=this.y,e[i+2]=this.z,e}fromBufferAttribute(e,i){return this.x=e.getX(i),this.y=e.getY(i),this.z=e.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const e=(Math.random()-.5)*2,i=Math.random()*Math.PI*2,r=Math.sqrt(1-e**2);return this.x=r*Math.cos(i),this.y=r*Math.sin(i),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Dd=new Q,A_=new Zr;class wl{constructor(e=new Q(1/0,1/0,1/0),i=new Q(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=i}set(e,i){return this.min.copy(e),this.max.copy(i),this}setFromArray(e){this.makeEmpty();for(let i=0,r=e.length;i<r;i+=3)this.expandByPoint(ma.fromArray(e,i));return this}setFromBufferAttribute(e){this.makeEmpty();for(let i=0,r=e.count;i<r;i++)this.expandByPoint(ma.fromBufferAttribute(e,i));return this}setFromPoints(e){this.makeEmpty();for(let i=0,r=e.length;i<r;i++)this.expandByPoint(e[i]);return this}setFromCenterAndSize(e,i){const r=ma.copy(i).multiplyScalar(.5);return this.min.copy(e).sub(r),this.max.copy(e).add(r),this}setFromObject(e,i=!1){return this.makeEmpty(),this.expandByObject(e,i)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,i=!1){if(e.updateWorldMatrix(!1,!1),e.boundingBox!==void 0)e.boundingBox===null&&e.computeBoundingBox(),Vs.copy(e.boundingBox),Vs.applyMatrix4(e.matrixWorld),this.union(Vs);else{const l=e.geometry;if(l!==void 0)if(i&&l.attributes!==void 0&&l.attributes.position!==void 0){const c=l.attributes.position;for(let d=0,h=c.count;d<h;d++)ma.fromBufferAttribute(c,d).applyMatrix4(e.matrixWorld),this.expandByPoint(ma)}else l.boundingBox===null&&l.computeBoundingBox(),Vs.copy(l.boundingBox),Vs.applyMatrix4(e.matrixWorld),this.union(Vs)}const r=e.children;for(let l=0,c=r.length;l<c;l++)this.expandByObject(r[l],i);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,i){return i.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,ma),ma.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let i,r;return e.normal.x>0?(i=e.normal.x*this.min.x,r=e.normal.x*this.max.x):(i=e.normal.x*this.max.x,r=e.normal.x*this.min.x),e.normal.y>0?(i+=e.normal.y*this.min.y,r+=e.normal.y*this.max.y):(i+=e.normal.y*this.max.y,r+=e.normal.y*this.min.y),e.normal.z>0?(i+=e.normal.z*this.min.z,r+=e.normal.z*this.max.z):(i+=e.normal.z*this.max.z,r+=e.normal.z*this.min.z),i<=-e.constant&&r>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(fl),Ju.subVectors(this.max,fl),ks.subVectors(e.a,fl),js.subVectors(e.b,fl),Xs.subVectors(e.c,fl),ir.subVectors(js,ks),ar.subVectors(Xs,js),Ir.subVectors(ks,Xs);let i=[0,-ir.z,ir.y,0,-ar.z,ar.y,0,-Ir.z,Ir.y,ir.z,0,-ir.x,ar.z,0,-ar.x,Ir.z,0,-Ir.x,-ir.y,ir.x,0,-ar.y,ar.x,0,-Ir.y,Ir.x,0];return!Ld(i,ks,js,Xs,Ju)||(i=[1,0,0,0,1,0,0,0,1],!Ld(i,ks,js,Xs,Ju))?!1:($u.crossVectors(ir,ar),i=[$u.x,$u.y,$u.z],Ld(i,ks,js,Xs,Ju))}clampPoint(e,i){return i.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ma).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ma).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(pa[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),pa[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),pa[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),pa[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),pa[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),pa[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),pa[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),pa[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(pa),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}}const pa=[new Q,new Q,new Q,new Q,new Q,new Q,new Q,new Q],ma=new Q,Vs=new wl,ks=new Q,js=new Q,Xs=new Q,ir=new Q,ar=new Q,Ir=new Q,fl=new Q,Ju=new Q,$u=new Q,Br=new Q;function Ld(o,e,i,r,l){for(let c=0,d=o.length-3;c<=d;c+=3){Br.fromArray(o,c);const h=l.x*Math.abs(Br.x)+l.y*Math.abs(Br.y)+l.z*Math.abs(Br.z),p=e.dot(Br),g=i.dot(Br),v=r.dot(Br);if(Math.max(-Math.max(p,g,v),Math.min(p,g,v))>h)return!1}return!0}const pT=new wl,hl=new Q,Ud=new Q;class gp{constructor(e=new Q,i=-1){this.center=e,this.radius=i}set(e,i){return this.center.copy(e),this.radius=i,this}setFromPoints(e,i){const r=this.center;i!==void 0?r.copy(i):pT.setFromPoints(e).getCenter(r);let l=0;for(let c=0,d=e.length;c<d;c++)l=Math.max(l,r.distanceToSquared(e[c]));return this.radius=Math.sqrt(l),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){const i=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=i*i}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,i){const r=this.center.distanceToSquared(e);return i.copy(e),r>this.radius*this.radius&&(i.sub(this.center).normalize(),i.multiplyScalar(this.radius).add(this.center)),i}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;hl.subVectors(e,this.center);const i=hl.lengthSq();if(i>this.radius*this.radius){const r=Math.sqrt(i),l=(r-this.radius)*.5;this.center.addScaledVector(hl,l/r),this.radius+=l}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ud.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(hl.copy(e.center).add(Ud)),this.expandByPoint(hl.copy(e.center).sub(Ud))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}}const ga=new Q,Nd=new Q,tc=new Q,rr=new Q,Od=new Q,ec=new Q,Pd=new Q;class ux{constructor(e=new Q,i=new Q(0,0,-1)){this.origin=e,this.direction=i}set(e,i){return this.origin.copy(e),this.direction.copy(i),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,i){return i.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ga)),this}closestPointToPoint(e,i){i.subVectors(e,this.origin);const r=i.dot(this.direction);return r<0?i.copy(this.origin):i.copy(this.origin).addScaledVector(this.direction,r)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){const i=ga.subVectors(e,this.origin).dot(this.direction);return i<0?this.origin.distanceToSquared(e):(ga.copy(this.origin).addScaledVector(this.direction,i),ga.distanceToSquared(e))}distanceSqToSegment(e,i,r,l){Nd.copy(e).add(i).multiplyScalar(.5),tc.copy(i).sub(e).normalize(),rr.copy(this.origin).sub(Nd);const c=e.distanceTo(i)*.5,d=-this.direction.dot(tc),h=rr.dot(this.direction),p=-rr.dot(tc),g=rr.lengthSq(),v=Math.abs(1-d*d);let m,y,M,b;if(v>0)if(m=d*p-h,y=d*h-p,b=c*v,m>=0)if(y>=-b)if(y<=b){const T=1/v;m*=T,y*=T,M=m*(m+d*y+2*h)+y*(d*m+y+2*p)+g}else y=c,m=Math.max(0,-(d*y+h)),M=-m*m+y*(y+2*p)+g;else y=-c,m=Math.max(0,-(d*y+h)),M=-m*m+y*(y+2*p)+g;else y<=-b?(m=Math.max(0,-(-d*c+h)),y=m>0?-c:Math.min(Math.max(-c,-p),c),M=-m*m+y*(y+2*p)+g):y<=b?(m=0,y=Math.min(Math.max(-c,-p),c),M=y*(y+2*p)+g):(m=Math.max(0,-(d*c+h)),y=m>0?c:Math.min(Math.max(-c,-p),c),M=-m*m+y*(y+2*p)+g);else y=d>0?-c:c,m=Math.max(0,-(d*y+h)),M=-m*m+y*(y+2*p)+g;return r&&r.copy(this.origin).addScaledVector(this.direction,m),l&&l.copy(Nd).addScaledVector(tc,y),M}intersectSphere(e,i){ga.subVectors(e.center,this.origin);const r=ga.dot(this.direction),l=ga.dot(ga)-r*r,c=e.radius*e.radius;if(l>c)return null;const d=Math.sqrt(c-l),h=r-d,p=r+d;return p<0?null:h<0?this.at(p,i):this.at(h,i)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){const i=e.normal.dot(this.direction);if(i===0)return e.distanceToPoint(this.origin)===0?0:null;const r=-(this.origin.dot(e.normal)+e.constant)/i;return r>=0?r:null}intersectPlane(e,i){const r=this.distanceToPlane(e);return r===null?null:this.at(r,i)}intersectsPlane(e){const i=e.distanceToPoint(this.origin);return i===0||e.normal.dot(this.direction)*i<0}intersectBox(e,i){let r,l,c,d,h,p;const g=1/this.direction.x,v=1/this.direction.y,m=1/this.direction.z,y=this.origin;return g>=0?(r=(e.min.x-y.x)*g,l=(e.max.x-y.x)*g):(r=(e.max.x-y.x)*g,l=(e.min.x-y.x)*g),v>=0?(c=(e.min.y-y.y)*v,d=(e.max.y-y.y)*v):(c=(e.max.y-y.y)*v,d=(e.min.y-y.y)*v),r>d||c>l||((c>r||isNaN(r))&&(r=c),(d<l||isNaN(l))&&(l=d),m>=0?(h=(e.min.z-y.z)*m,p=(e.max.z-y.z)*m):(h=(e.max.z-y.z)*m,p=(e.min.z-y.z)*m),r>p||h>l)||((h>r||r!==r)&&(r=h),(p<l||l!==l)&&(l=p),l<0)?null:this.at(r>=0?r:l,i)}intersectsBox(e){return this.intersectBox(e,ga)!==null}intersectTriangle(e,i,r,l,c){Od.subVectors(i,e),ec.subVectors(r,e),Pd.crossVectors(Od,ec);let d=this.direction.dot(Pd),h;if(d>0){if(l)return null;h=1}else if(d<0)h=-1,d=-d;else return null;rr.subVectors(this.origin,e);const p=h*this.direction.dot(ec.crossVectors(rr,ec));if(p<0)return null;const g=h*this.direction.dot(Od.cross(rr));if(g<0||p+g>d)return null;const v=-h*rr.dot(Pd);return v<0?null:this.at(v/d,c)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class on{constructor(e,i,r,l,c,d,h,p,g,v,m,y,M,b,T,S){on.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,i,r,l,c,d,h,p,g,v,m,y,M,b,T,S)}set(e,i,r,l,c,d,h,p,g,v,m,y,M,b,T,S){const x=this.elements;return x[0]=e,x[4]=i,x[8]=r,x[12]=l,x[1]=c,x[5]=d,x[9]=h,x[13]=p,x[2]=g,x[6]=v,x[10]=m,x[14]=y,x[3]=M,x[7]=b,x[11]=T,x[15]=S,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new on().fromArray(this.elements)}copy(e){const i=this.elements,r=e.elements;return i[0]=r[0],i[1]=r[1],i[2]=r[2],i[3]=r[3],i[4]=r[4],i[5]=r[5],i[6]=r[6],i[7]=r[7],i[8]=r[8],i[9]=r[9],i[10]=r[10],i[11]=r[11],i[12]=r[12],i[13]=r[13],i[14]=r[14],i[15]=r[15],this}copyPosition(e){const i=this.elements,r=e.elements;return i[12]=r[12],i[13]=r[13],i[14]=r[14],this}setFromMatrix3(e){const i=e.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(e,i,r){return e.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),r.setFromMatrixColumn(this,2),this}makeBasis(e,i,r){return this.set(e.x,i.x,r.x,0,e.y,i.y,r.y,0,e.z,i.z,r.z,0,0,0,0,1),this}extractRotation(e){const i=this.elements,r=e.elements,l=1/Ws.setFromMatrixColumn(e,0).length(),c=1/Ws.setFromMatrixColumn(e,1).length(),d=1/Ws.setFromMatrixColumn(e,2).length();return i[0]=r[0]*l,i[1]=r[1]*l,i[2]=r[2]*l,i[3]=0,i[4]=r[4]*c,i[5]=r[5]*c,i[6]=r[6]*c,i[7]=0,i[8]=r[8]*d,i[9]=r[9]*d,i[10]=r[10]*d,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(e){const i=this.elements,r=e.x,l=e.y,c=e.z,d=Math.cos(r),h=Math.sin(r),p=Math.cos(l),g=Math.sin(l),v=Math.cos(c),m=Math.sin(c);if(e.order==="XYZ"){const y=d*v,M=d*m,b=h*v,T=h*m;i[0]=p*v,i[4]=-p*m,i[8]=g,i[1]=M+b*g,i[5]=y-T*g,i[9]=-h*p,i[2]=T-y*g,i[6]=b+M*g,i[10]=d*p}else if(e.order==="YXZ"){const y=p*v,M=p*m,b=g*v,T=g*m;i[0]=y+T*h,i[4]=b*h-M,i[8]=d*g,i[1]=d*m,i[5]=d*v,i[9]=-h,i[2]=M*h-b,i[6]=T+y*h,i[10]=d*p}else if(e.order==="ZXY"){const y=p*v,M=p*m,b=g*v,T=g*m;i[0]=y-T*h,i[4]=-d*m,i[8]=b+M*h,i[1]=M+b*h,i[5]=d*v,i[9]=T-y*h,i[2]=-d*g,i[6]=h,i[10]=d*p}else if(e.order==="ZYX"){const y=d*v,M=d*m,b=h*v,T=h*m;i[0]=p*v,i[4]=b*g-M,i[8]=y*g+T,i[1]=p*m,i[5]=T*g+y,i[9]=M*g-b,i[2]=-g,i[6]=h*p,i[10]=d*p}else if(e.order==="YZX"){const y=d*p,M=d*g,b=h*p,T=h*g;i[0]=p*v,i[4]=T-y*m,i[8]=b*m+M,i[1]=m,i[5]=d*v,i[9]=-h*v,i[2]=-g*v,i[6]=M*m+b,i[10]=y-T*m}else if(e.order==="XZY"){const y=d*p,M=d*g,b=h*p,T=h*g;i[0]=p*v,i[4]=-m,i[8]=g*v,i[1]=y*m+T,i[5]=d*v,i[9]=M*m-b,i[2]=b*m-M,i[6]=h*v,i[10]=T*m+y}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(e){return this.compose(mT,e,gT)}lookAt(e,i,r){const l=this.elements;return ri.subVectors(e,i),ri.lengthSq()===0&&(ri.z=1),ri.normalize(),sr.crossVectors(r,ri),sr.lengthSq()===0&&(Math.abs(r.z)===1?ri.x+=1e-4:ri.z+=1e-4,ri.normalize(),sr.crossVectors(r,ri)),sr.normalize(),nc.crossVectors(ri,sr),l[0]=sr.x,l[4]=nc.x,l[8]=ri.x,l[1]=sr.y,l[5]=nc.y,l[9]=ri.y,l[2]=sr.z,l[6]=nc.z,l[10]=ri.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,i){const r=e.elements,l=i.elements,c=this.elements,d=r[0],h=r[4],p=r[8],g=r[12],v=r[1],m=r[5],y=r[9],M=r[13],b=r[2],T=r[6],S=r[10],x=r[14],z=r[3],C=r[7],N=r[11],I=r[15],G=l[0],D=l[4],K=l[8],R=l[12],U=l[1],ct=l[5],vt=l[9],et=l[13],st=l[2],it=l[6],Z=l[10],J=l[14],tt=l[3],pt=l[7],ft=l[11],at=l[15];return c[0]=d*G+h*U+p*st+g*tt,c[4]=d*D+h*ct+p*it+g*pt,c[8]=d*K+h*vt+p*Z+g*ft,c[12]=d*R+h*et+p*J+g*at,c[1]=v*G+m*U+y*st+M*tt,c[5]=v*D+m*ct+y*it+M*pt,c[9]=v*K+m*vt+y*Z+M*ft,c[13]=v*R+m*et+y*J+M*at,c[2]=b*G+T*U+S*st+x*tt,c[6]=b*D+T*ct+S*it+x*pt,c[10]=b*K+T*vt+S*Z+x*ft,c[14]=b*R+T*et+S*J+x*at,c[3]=z*G+C*U+N*st+I*tt,c[7]=z*D+C*ct+N*it+I*pt,c[11]=z*K+C*vt+N*Z+I*ft,c[15]=z*R+C*et+N*J+I*at,this}multiplyScalar(e){const i=this.elements;return i[0]*=e,i[4]*=e,i[8]*=e,i[12]*=e,i[1]*=e,i[5]*=e,i[9]*=e,i[13]*=e,i[2]*=e,i[6]*=e,i[10]*=e,i[14]*=e,i[3]*=e,i[7]*=e,i[11]*=e,i[15]*=e,this}determinant(){const e=this.elements,i=e[0],r=e[4],l=e[8],c=e[12],d=e[1],h=e[5],p=e[9],g=e[13],v=e[2],m=e[6],y=e[10],M=e[14],b=e[3],T=e[7],S=e[11],x=e[15];return b*(+c*p*m-l*g*m-c*h*y+r*g*y+l*h*M-r*p*M)+T*(+i*p*M-i*g*y+c*d*y-l*d*M+l*g*v-c*p*v)+S*(+i*g*m-i*h*M-c*d*m+r*d*M+c*h*v-r*g*v)+x*(-l*h*v-i*p*m+i*h*y+l*d*m-r*d*y+r*p*v)}transpose(){const e=this.elements;let i;return i=e[1],e[1]=e[4],e[4]=i,i=e[2],e[2]=e[8],e[8]=i,i=e[6],e[6]=e[9],e[9]=i,i=e[3],e[3]=e[12],e[12]=i,i=e[7],e[7]=e[13],e[13]=i,i=e[11],e[11]=e[14],e[14]=i,this}setPosition(e,i,r){const l=this.elements;return e.isVector3?(l[12]=e.x,l[13]=e.y,l[14]=e.z):(l[12]=e,l[13]=i,l[14]=r),this}invert(){const e=this.elements,i=e[0],r=e[1],l=e[2],c=e[3],d=e[4],h=e[5],p=e[6],g=e[7],v=e[8],m=e[9],y=e[10],M=e[11],b=e[12],T=e[13],S=e[14],x=e[15],z=m*S*g-T*y*g+T*p*M-h*S*M-m*p*x+h*y*x,C=b*y*g-v*S*g-b*p*M+d*S*M+v*p*x-d*y*x,N=v*T*g-b*m*g+b*h*M-d*T*M-v*h*x+d*m*x,I=b*m*p-v*T*p-b*h*y+d*T*y+v*h*S-d*m*S,G=i*z+r*C+l*N+c*I;if(G===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const D=1/G;return e[0]=z*D,e[1]=(T*y*c-m*S*c-T*l*M+r*S*M+m*l*x-r*y*x)*D,e[2]=(h*S*c-T*p*c+T*l*g-r*S*g-h*l*x+r*p*x)*D,e[3]=(m*p*c-h*y*c-m*l*g+r*y*g+h*l*M-r*p*M)*D,e[4]=C*D,e[5]=(v*S*c-b*y*c+b*l*M-i*S*M-v*l*x+i*y*x)*D,e[6]=(b*p*c-d*S*c-b*l*g+i*S*g+d*l*x-i*p*x)*D,e[7]=(d*y*c-v*p*c+v*l*g-i*y*g-d*l*M+i*p*M)*D,e[8]=N*D,e[9]=(b*m*c-v*T*c-b*r*M+i*T*M+v*r*x-i*m*x)*D,e[10]=(d*T*c-b*h*c+b*r*g-i*T*g-d*r*x+i*h*x)*D,e[11]=(v*h*c-d*m*c-v*r*g+i*m*g+d*r*M-i*h*M)*D,e[12]=I*D,e[13]=(v*T*l-b*m*l+b*r*y-i*T*y-v*r*S+i*m*S)*D,e[14]=(b*h*l-d*T*l-b*r*p+i*T*p+d*r*S-i*h*S)*D,e[15]=(d*m*l-v*h*l+v*r*p-i*m*p-d*r*y+i*h*y)*D,this}scale(e){const i=this.elements,r=e.x,l=e.y,c=e.z;return i[0]*=r,i[4]*=l,i[8]*=c,i[1]*=r,i[5]*=l,i[9]*=c,i[2]*=r,i[6]*=l,i[10]*=c,i[3]*=r,i[7]*=l,i[11]*=c,this}getMaxScaleOnAxis(){const e=this.elements,i=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],r=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],l=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(i,r,l))}makeTranslation(e,i,r){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,i,0,0,1,r,0,0,0,1),this}makeRotationX(e){const i=Math.cos(e),r=Math.sin(e);return this.set(1,0,0,0,0,i,-r,0,0,r,i,0,0,0,0,1),this}makeRotationY(e){const i=Math.cos(e),r=Math.sin(e);return this.set(i,0,r,0,0,1,0,0,-r,0,i,0,0,0,0,1),this}makeRotationZ(e){const i=Math.cos(e),r=Math.sin(e);return this.set(i,-r,0,0,r,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,i){const r=Math.cos(i),l=Math.sin(i),c=1-r,d=e.x,h=e.y,p=e.z,g=c*d,v=c*h;return this.set(g*d+r,g*h-l*p,g*p+l*h,0,g*h+l*p,v*h+r,v*p-l*d,0,g*p-l*h,v*p+l*d,c*p*p+r,0,0,0,0,1),this}makeScale(e,i,r){return this.set(e,0,0,0,0,i,0,0,0,0,r,0,0,0,0,1),this}makeShear(e,i,r,l,c,d){return this.set(1,r,c,0,e,1,d,0,i,l,1,0,0,0,0,1),this}compose(e,i,r){const l=this.elements,c=i._x,d=i._y,h=i._z,p=i._w,g=c+c,v=d+d,m=h+h,y=c*g,M=c*v,b=c*m,T=d*v,S=d*m,x=h*m,z=p*g,C=p*v,N=p*m,I=r.x,G=r.y,D=r.z;return l[0]=(1-(T+x))*I,l[1]=(M+N)*I,l[2]=(b-C)*I,l[3]=0,l[4]=(M-N)*G,l[5]=(1-(y+x))*G,l[6]=(S+z)*G,l[7]=0,l[8]=(b+C)*D,l[9]=(S-z)*D,l[10]=(1-(y+T))*D,l[11]=0,l[12]=e.x,l[13]=e.y,l[14]=e.z,l[15]=1,this}decompose(e,i,r){const l=this.elements;let c=Ws.set(l[0],l[1],l[2]).length();const d=Ws.set(l[4],l[5],l[6]).length(),h=Ws.set(l[8],l[9],l[10]).length();this.determinant()<0&&(c=-c),e.x=l[12],e.y=l[13],e.z=l[14],Ci.copy(this);const g=1/c,v=1/d,m=1/h;return Ci.elements[0]*=g,Ci.elements[1]*=g,Ci.elements[2]*=g,Ci.elements[4]*=v,Ci.elements[5]*=v,Ci.elements[6]*=v,Ci.elements[8]*=m,Ci.elements[9]*=m,Ci.elements[10]*=m,i.setFromRotationMatrix(Ci),r.x=c,r.y=d,r.z=h,this}makePerspective(e,i,r,l,c,d,h=Ea){const p=this.elements,g=2*c/(i-e),v=2*c/(r-l),m=(i+e)/(i-e),y=(r+l)/(r-l);let M,b;if(h===Ea)M=-(d+c)/(d-c),b=-2*d*c/(d-c);else if(h===Dc)M=-d/(d-c),b=-d*c/(d-c);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+h);return p[0]=g,p[4]=0,p[8]=m,p[12]=0,p[1]=0,p[5]=v,p[9]=y,p[13]=0,p[2]=0,p[6]=0,p[10]=M,p[14]=b,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(e,i,r,l,c,d,h=Ea){const p=this.elements,g=1/(i-e),v=1/(r-l),m=1/(d-c),y=(i+e)*g,M=(r+l)*v;let b,T;if(h===Ea)b=(d+c)*m,T=-2*m;else if(h===Dc)b=c*m,T=-1*m;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+h);return p[0]=2*g,p[4]=0,p[8]=0,p[12]=-y,p[1]=0,p[5]=2*v,p[9]=0,p[13]=-M,p[2]=0,p[6]=0,p[10]=T,p[14]=-b,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(e){const i=this.elements,r=e.elements;for(let l=0;l<16;l++)if(i[l]!==r[l])return!1;return!0}fromArray(e,i=0){for(let r=0;r<16;r++)this.elements[r]=e[r+i];return this}toArray(e=[],i=0){const r=this.elements;return e[i]=r[0],e[i+1]=r[1],e[i+2]=r[2],e[i+3]=r[3],e[i+4]=r[4],e[i+5]=r[5],e[i+6]=r[6],e[i+7]=r[7],e[i+8]=r[8],e[i+9]=r[9],e[i+10]=r[10],e[i+11]=r[11],e[i+12]=r[12],e[i+13]=r[13],e[i+14]=r[14],e[i+15]=r[15],e}}const Ws=new Q,Ci=new on,mT=new Q(0,0,0),gT=new Q(1,1,1),sr=new Q,nc=new Q,ri=new Q,R_=new on,w_=new Zr;class zc{constructor(e=0,i=0,r=0,l=zc.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=i,this._z=r,this._order=l}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,i,r,l=this._order){return this._x=e,this._y=i,this._z=r,this._order=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,i=this._order,r=!0){const l=e.elements,c=l[0],d=l[4],h=l[8],p=l[1],g=l[5],v=l[9],m=l[2],y=l[6],M=l[10];switch(i){case"XYZ":this._y=Math.asin(kn(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(-v,M),this._z=Math.atan2(-d,c)):(this._x=Math.atan2(y,g),this._z=0);break;case"YXZ":this._x=Math.asin(-kn(v,-1,1)),Math.abs(v)<.9999999?(this._y=Math.atan2(h,M),this._z=Math.atan2(p,g)):(this._y=Math.atan2(-m,c),this._z=0);break;case"ZXY":this._x=Math.asin(kn(y,-1,1)),Math.abs(y)<.9999999?(this._y=Math.atan2(-m,M),this._z=Math.atan2(-d,g)):(this._y=0,this._z=Math.atan2(p,c));break;case"ZYX":this._y=Math.asin(-kn(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(y,M),this._z=Math.atan2(p,c)):(this._x=0,this._z=Math.atan2(-d,g));break;case"YZX":this._z=Math.asin(kn(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(-v,g),this._y=Math.atan2(-m,c)):(this._x=0,this._y=Math.atan2(h,M));break;case"XZY":this._z=Math.asin(-kn(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(y,g),this._y=Math.atan2(h,c)):(this._x=Math.atan2(-v,M),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,r===!0&&this._onChangeCallback(),this}setFromQuaternion(e,i,r){return R_.makeRotationFromQuaternion(e),this.setFromRotationMatrix(R_,i,r)}setFromVector3(e,i=this._order){return this.set(e.x,e.y,e.z,i)}reorder(e){return w_.setFromEuler(this),this.setFromQuaternion(w_,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],i=0){return e[i]=this._x,e[i+1]=this._y,e[i+2]=this._z,e[i+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}zc.DEFAULT_ORDER="XYZ";class cx{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}}let vT=0;const C_=new Q,qs=new Zr,va=new on,ic=new Q,dl=new Q,_T=new Q,yT=new Zr,D_=new Q(1,0,0),L_=new Q(0,1,0),U_=new Q(0,0,1),xT={type:"added"},ST={type:"removed"};class Pn extends Kr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:vT++}),this.uuid=fr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Pn.DEFAULT_UP.clone();const e=new Q,i=new zc,r=new Zr,l=new Q(1,1,1);function c(){r.setFromEuler(i,!1)}function d(){i.setFromQuaternion(r,void 0,!1)}i._onChange(c),r._onChange(d),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:l},modelViewMatrix:{value:new on},normalMatrix:{value:new ge}}),this.matrix=new on,this.matrixWorld=new on,this.matrixAutoUpdate=Pn.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.matrixWorldAutoUpdate=Pn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.layers=new cx,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,i){this.quaternion.setFromAxisAngle(e,i)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,i){return qs.setFromAxisAngle(e,i),this.quaternion.multiply(qs),this}rotateOnWorldAxis(e,i){return qs.setFromAxisAngle(e,i),this.quaternion.premultiply(qs),this}rotateX(e){return this.rotateOnAxis(D_,e)}rotateY(e){return this.rotateOnAxis(L_,e)}rotateZ(e){return this.rotateOnAxis(U_,e)}translateOnAxis(e,i){return C_.copy(e).applyQuaternion(this.quaternion),this.position.add(C_.multiplyScalar(i)),this}translateX(e){return this.translateOnAxis(D_,e)}translateY(e){return this.translateOnAxis(L_,e)}translateZ(e){return this.translateOnAxis(U_,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(va.copy(this.matrixWorld).invert())}lookAt(e,i,r){e.isVector3?ic.copy(e):ic.set(e,i,r);const l=this.parent;this.updateWorldMatrix(!0,!1),dl.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?va.lookAt(dl,ic,this.up):va.lookAt(ic,dl,this.up),this.quaternion.setFromRotationMatrix(va),l&&(va.extractRotation(l.matrixWorld),qs.setFromRotationMatrix(va),this.quaternion.premultiply(qs.invert()))}add(e){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(xT)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let r=0;r<arguments.length;r++)this.remove(arguments[r]);return this}const i=this.children.indexOf(e);return i!==-1&&(e.parent=null,this.children.splice(i,1),e.dispatchEvent(ST)),this}removeFromParent(){const e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),va.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),va.multiply(e.parent.matrixWorld)),e.applyMatrix4(va),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,i){if(this[e]===i)return this;for(let r=0,l=this.children.length;r<l;r++){const d=this.children[r].getObjectByProperty(e,i);if(d!==void 0)return d}}getObjectsByProperty(e,i){let r=[];this[e]===i&&r.push(this);for(let l=0,c=this.children.length;l<c;l++){const d=this.children[l].getObjectsByProperty(e,i);d.length>0&&(r=r.concat(d))}return r}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(dl,e,_T),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(dl,yT,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return e.set(i[8],i[9],i[10]).normalize()}raycast(){}traverse(e){e(this);const i=this.children;for(let r=0,l=i.length;r<l;r++)i[r].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);const i=this.children;for(let r=0,l=i.length;r<l;r++)i[r].traverseVisible(e)}traverseAncestors(e){const i=this.parent;i!==null&&(e(i),i.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);const i=this.children;for(let r=0,l=i.length;r<l;r++){const c=i[r];(c.matrixWorldAutoUpdate===!0||e===!0)&&c.updateMatrixWorld(e)}}updateWorldMatrix(e,i){const r=this.parent;if(e===!0&&r!==null&&r.matrixWorldAutoUpdate===!0&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),i===!0){const l=this.children;for(let c=0,d=l.length;c<d;c++){const h=l[c];h.matrixWorldAutoUpdate===!0&&h.updateWorldMatrix(!1,!0)}}}toJSON(e){const i=e===void 0||typeof e=="string",r={};i&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},r.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const l={};l.uuid=this.uuid,l.type=this.type,this.name!==""&&(l.name=this.name),this.castShadow===!0&&(l.castShadow=!0),this.receiveShadow===!0&&(l.receiveShadow=!0),this.visible===!1&&(l.visible=!1),this.frustumCulled===!1&&(l.frustumCulled=!1),this.renderOrder!==0&&(l.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(l.userData=this.userData),l.layers=this.layers.mask,l.matrix=this.matrix.toArray(),l.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(l.matrixAutoUpdate=!1),this.isInstancedMesh&&(l.type="InstancedMesh",l.count=this.count,l.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(l.instanceColor=this.instanceColor.toJSON()));function c(h,p){return h[p.uuid]===void 0&&(h[p.uuid]=p.toJSON(e)),p.uuid}if(this.isScene)this.background&&(this.background.isColor?l.background=this.background.toJSON():this.background.isTexture&&(l.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(l.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){l.geometry=c(e.geometries,this.geometry);const h=this.geometry.parameters;if(h!==void 0&&h.shapes!==void 0){const p=h.shapes;if(Array.isArray(p))for(let g=0,v=p.length;g<v;g++){const m=p[g];c(e.shapes,m)}else c(e.shapes,p)}}if(this.isSkinnedMesh&&(l.bindMode=this.bindMode,l.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(c(e.skeletons,this.skeleton),l.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const h=[];for(let p=0,g=this.material.length;p<g;p++)h.push(c(e.materials,this.material[p]));l.material=h}else l.material=c(e.materials,this.material);if(this.children.length>0){l.children=[];for(let h=0;h<this.children.length;h++)l.children.push(this.children[h].toJSON(e).object)}if(this.animations.length>0){l.animations=[];for(let h=0;h<this.animations.length;h++){const p=this.animations[h];l.animations.push(c(e.animations,p))}}if(i){const h=d(e.geometries),p=d(e.materials),g=d(e.textures),v=d(e.images),m=d(e.shapes),y=d(e.skeletons),M=d(e.animations),b=d(e.nodes);h.length>0&&(r.geometries=h),p.length>0&&(r.materials=p),g.length>0&&(r.textures=g),v.length>0&&(r.images=v),m.length>0&&(r.shapes=m),y.length>0&&(r.skeletons=y),M.length>0&&(r.animations=M),b.length>0&&(r.nodes=b)}return r.object=l,r;function d(h){const p=[];for(const g in h){const v=h[g];delete v.metadata,p.push(v)}return p}}clone(e){return new this.constructor().copy(this,e)}copy(e,i=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),i===!0)for(let r=0;r<e.children.length;r++){const l=e.children[r];this.add(l.clone())}return this}}Pn.DEFAULT_UP=new Q(0,1,0);Pn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Pn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Di=new Q,_a=new Q,zd=new Q,ya=new Q,Ys=new Q,Zs=new Q,N_=new Q,Id=new Q,Bd=new Q,Fd=new Q;let ac=!1;class Si{constructor(e=new Q,i=new Q,r=new Q){this.a=e,this.b=i,this.c=r}static getNormal(e,i,r,l){l.subVectors(r,i),Di.subVectors(e,i),l.cross(Di);const c=l.lengthSq();return c>0?l.multiplyScalar(1/Math.sqrt(c)):l.set(0,0,0)}static getBarycoord(e,i,r,l,c){Di.subVectors(l,i),_a.subVectors(r,i),zd.subVectors(e,i);const d=Di.dot(Di),h=Di.dot(_a),p=Di.dot(zd),g=_a.dot(_a),v=_a.dot(zd),m=d*g-h*h;if(m===0)return c.set(-2,-1,-1);const y=1/m,M=(g*p-h*v)*y,b=(d*v-h*p)*y;return c.set(1-M-b,b,M)}static containsPoint(e,i,r,l){return this.getBarycoord(e,i,r,l,ya),ya.x>=0&&ya.y>=0&&ya.x+ya.y<=1}static getUV(e,i,r,l,c,d,h,p){return ac===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),ac=!0),this.getInterpolation(e,i,r,l,c,d,h,p)}static getInterpolation(e,i,r,l,c,d,h,p){return this.getBarycoord(e,i,r,l,ya),p.setScalar(0),p.addScaledVector(c,ya.x),p.addScaledVector(d,ya.y),p.addScaledVector(h,ya.z),p}static isFrontFacing(e,i,r,l){return Di.subVectors(r,i),_a.subVectors(e,i),Di.cross(_a).dot(l)<0}set(e,i,r){return this.a.copy(e),this.b.copy(i),this.c.copy(r),this}setFromPointsAndIndices(e,i,r,l){return this.a.copy(e[i]),this.b.copy(e[r]),this.c.copy(e[l]),this}setFromAttributeAndIndices(e,i,r,l){return this.a.fromBufferAttribute(e,i),this.b.fromBufferAttribute(e,r),this.c.fromBufferAttribute(e,l),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Di.subVectors(this.c,this.b),_a.subVectors(this.a,this.b),Di.cross(_a).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return Si.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,i){return Si.getBarycoord(e,this.a,this.b,this.c,i)}getUV(e,i,r,l,c){return ac===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),ac=!0),Si.getInterpolation(e,this.a,this.b,this.c,i,r,l,c)}getInterpolation(e,i,r,l,c){return Si.getInterpolation(e,this.a,this.b,this.c,i,r,l,c)}containsPoint(e){return Si.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return Si.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,i){const r=this.a,l=this.b,c=this.c;let d,h;Ys.subVectors(l,r),Zs.subVectors(c,r),Id.subVectors(e,r);const p=Ys.dot(Id),g=Zs.dot(Id);if(p<=0&&g<=0)return i.copy(r);Bd.subVectors(e,l);const v=Ys.dot(Bd),m=Zs.dot(Bd);if(v>=0&&m<=v)return i.copy(l);const y=p*m-v*g;if(y<=0&&p>=0&&v<=0)return d=p/(p-v),i.copy(r).addScaledVector(Ys,d);Fd.subVectors(e,c);const M=Ys.dot(Fd),b=Zs.dot(Fd);if(b>=0&&M<=b)return i.copy(c);const T=M*g-p*b;if(T<=0&&g>=0&&b<=0)return h=g/(g-b),i.copy(r).addScaledVector(Zs,h);const S=v*b-M*m;if(S<=0&&m-v>=0&&M-b>=0)return N_.subVectors(c,l),h=(m-v)/(m-v+(M-b)),i.copy(l).addScaledVector(N_,h);const x=1/(S+T+y);return d=T*x,h=y*x,i.copy(r).addScaledVector(Ys,d).addScaledVector(Zs,h)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}}let MT=0;class vo extends Kr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:MT++}),this.uuid=fr(),this.name="",this.type="Material",this.blending=uo,this.side=Zi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=qy,this.blendDst=Yy,this.blendEquation=oo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.depthFunc=np,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Wb,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Td,this.stencilZFail=Td,this.stencilZPass=Td,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(const i in e){const r=e[i];if(r===void 0){console.warn(`THREE.Material: parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){console.warn(`THREE.Material: '${i}' is not a property of THREE.${this.type}.`);continue}l&&l.isColor?l.set(r):l&&l.isVector3&&r&&r.isVector3?l.copy(r):this[i]=r}}toJSON(e){const i=e===void 0||typeof e=="string";i&&(e={textures:{},images:{}});const r={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.color&&this.color.isColor&&(r.color=this.color.getHex()),this.roughness!==void 0&&(r.roughness=this.roughness),this.metalness!==void 0&&(r.metalness=this.metalness),this.sheen!==void 0&&(r.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(r.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(r.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(r.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(r.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(r.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(r.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(r.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(r.shininess=this.shininess),this.clearcoat!==void 0&&(r.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(r.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(r.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(r.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(r.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,r.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(r.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(r.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(r.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(r.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(r.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(r.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(r.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(r.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(r.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(r.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(r.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(r.lightMap=this.lightMap.toJSON(e).uuid,r.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(r.aoMap=this.aoMap.toJSON(e).uuid,r.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(r.bumpMap=this.bumpMap.toJSON(e).uuid,r.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(r.normalMap=this.normalMap.toJSON(e).uuid,r.normalMapType=this.normalMapType,r.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(r.displacementMap=this.displacementMap.toJSON(e).uuid,r.displacementScale=this.displacementScale,r.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(r.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(r.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(r.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(r.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(r.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(r.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(r.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(r.combine=this.combine)),this.envMapIntensity!==void 0&&(r.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(r.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(r.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(r.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(r.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(r.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(r.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(r.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(r.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(r.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(r.size=this.size),this.shadowSide!==null&&(r.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(r.sizeAttenuation=this.sizeAttenuation),this.blending!==uo&&(r.blending=this.blending),this.side!==Zi&&(r.side=this.side),this.vertexColors&&(r.vertexColors=!0),this.opacity<1&&(r.opacity=this.opacity),this.transparent===!0&&(r.transparent=this.transparent),r.depthFunc=this.depthFunc,r.depthTest=this.depthTest,r.depthWrite=this.depthWrite,r.colorWrite=this.colorWrite,r.stencilWrite=this.stencilWrite,r.stencilWriteMask=this.stencilWriteMask,r.stencilFunc=this.stencilFunc,r.stencilRef=this.stencilRef,r.stencilFuncMask=this.stencilFuncMask,r.stencilFail=this.stencilFail,r.stencilZFail=this.stencilZFail,r.stencilZPass=this.stencilZPass,this.rotation!==void 0&&this.rotation!==0&&(r.rotation=this.rotation),this.polygonOffset===!0&&(r.polygonOffset=!0),this.polygonOffsetFactor!==0&&(r.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(r.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(r.linewidth=this.linewidth),this.dashSize!==void 0&&(r.dashSize=this.dashSize),this.gapSize!==void 0&&(r.gapSize=this.gapSize),this.scale!==void 0&&(r.scale=this.scale),this.dithering===!0&&(r.dithering=!0),this.alphaTest>0&&(r.alphaTest=this.alphaTest),this.alphaHash===!0&&(r.alphaHash=this.alphaHash),this.alphaToCoverage===!0&&(r.alphaToCoverage=this.alphaToCoverage),this.premultipliedAlpha===!0&&(r.premultipliedAlpha=this.premultipliedAlpha),this.forceSinglePass===!0&&(r.forceSinglePass=this.forceSinglePass),this.wireframe===!0&&(r.wireframe=this.wireframe),this.wireframeLinewidth>1&&(r.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(r.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(r.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(r.flatShading=this.flatShading),this.visible===!1&&(r.visible=!1),this.toneMapped===!1&&(r.toneMapped=!1),this.fog===!1&&(r.fog=!1),Object.keys(this.userData).length>0&&(r.userData=this.userData);function l(c){const d=[];for(const h in c){const p=c[h];delete p.metadata,d.push(p)}return d}if(i){const c=l(e.textures),d=l(e.images);c.length>0&&(r.textures=c),d.length>0&&(r.images=d)}return r}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;const i=e.clippingPlanes;let r=null;if(i!==null){const l=i.length;r=new Array(l);for(let c=0;c!==l;++c)r[c]=i[c].clone()}return this.clippingPlanes=r,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}}const fx={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Li={h:0,s:0,l:0},rc={h:0,s:0,l:0};function Hd(o,e,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?o+(e-o)*6*i:i<1/2?e:i<2/3?o+(e-o)*6*(2/3-i):o}class Te{constructor(e,i,r){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,i,r)}set(e,i,r){if(i===void 0&&r===void 0){const l=e;l&&l.isColor?this.copy(l):typeof l=="number"?this.setHex(l):typeof l=="string"&&this.setStyle(l)}else this.setRGB(e,i,r);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,i=Ye){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,yi.toWorkingColorSpace(this,i),this}setRGB(e,i,r,l=yi.workingColorSpace){return this.r=e,this.g=i,this.b=r,yi.toWorkingColorSpace(this,l),this}setHSL(e,i,r,l=yi.workingColorSpace){if(e=eT(e,1),i=kn(i,0,1),r=kn(r,0,1),i===0)this.r=this.g=this.b=r;else{const c=r<=.5?r*(1+i):r+i-r*i,d=2*r-c;this.r=Hd(d,c,e+1/3),this.g=Hd(d,c,e),this.b=Hd(d,c,e-1/3)}return yi.toWorkingColorSpace(this,l),this}setStyle(e,i=Ye){function r(c){c!==void 0&&parseFloat(c)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let l;if(l=/^(\w+)\(([^\)]*)\)/.exec(e)){let c;const d=l[1],h=l[2];switch(d){case"rgb":case"rgba":if(c=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(h))return r(c[4]),this.setRGB(Math.min(255,parseInt(c[1],10))/255,Math.min(255,parseInt(c[2],10))/255,Math.min(255,parseInt(c[3],10))/255,i);if(c=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(h))return r(c[4]),this.setRGB(Math.min(100,parseInt(c[1],10))/100,Math.min(100,parseInt(c[2],10))/100,Math.min(100,parseInt(c[3],10))/100,i);break;case"hsl":case"hsla":if(c=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(h))return r(c[4]),this.setHSL(parseFloat(c[1])/360,parseFloat(c[2])/100,parseFloat(c[3])/100,i);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(l=/^\#([A-Fa-f\d]+)$/.exec(e)){const c=l[1],d=c.length;if(d===3)return this.setRGB(parseInt(c.charAt(0),16)/15,parseInt(c.charAt(1),16)/15,parseInt(c.charAt(2),16)/15,i);if(d===6)return this.setHex(parseInt(c,16),i);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,i);return this}setColorName(e,i=Ye){const r=fx[e.toLowerCase()];return r!==void 0?this.setHex(r,i):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=co(e.r),this.g=co(e.g),this.b=co(e.b),this}copyLinearToSRGB(e){return this.r=wd(e.r),this.g=wd(e.g),this.b=wd(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Ye){return yi.fromWorkingColorSpace(Nn.copy(this),e),Math.round(kn(Nn.r*255,0,255))*65536+Math.round(kn(Nn.g*255,0,255))*256+Math.round(kn(Nn.b*255,0,255))}getHexString(e=Ye){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,i=yi.workingColorSpace){yi.fromWorkingColorSpace(Nn.copy(this),i);const r=Nn.r,l=Nn.g,c=Nn.b,d=Math.max(r,l,c),h=Math.min(r,l,c);let p,g;const v=(h+d)/2;if(h===d)p=0,g=0;else{const m=d-h;switch(g=v<=.5?m/(d+h):m/(2-d-h),d){case r:p=(l-c)/m+(l<c?6:0);break;case l:p=(c-r)/m+2;break;case c:p=(r-l)/m+4;break}p/=6}return e.h=p,e.s=g,e.l=v,e}getRGB(e,i=yi.workingColorSpace){return yi.fromWorkingColorSpace(Nn.copy(this),i),e.r=Nn.r,e.g=Nn.g,e.b=Nn.b,e}getStyle(e=Ye){yi.fromWorkingColorSpace(Nn.copy(this),e);const i=Nn.r,r=Nn.g,l=Nn.b;return e!==Ye?`color(${e} ${i.toFixed(3)} ${r.toFixed(3)} ${l.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(r*255)},${Math.round(l*255)})`}offsetHSL(e,i,r){return this.getHSL(Li),Li.h+=e,Li.s+=i,Li.l+=r,this.setHSL(Li.h,Li.s,Li.l),this}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,i){return this.r=e.r+i.r,this.g=e.g+i.g,this.b=e.b+i.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,i){return this.r+=(e.r-this.r)*i,this.g+=(e.g-this.g)*i,this.b+=(e.b-this.b)*i,this}lerpColors(e,i,r){return this.r=e.r+(i.r-e.r)*r,this.g=e.g+(i.g-e.g)*r,this.b=e.b+(i.b-e.b)*r,this}lerpHSL(e,i){this.getHSL(Li),e.getHSL(rc);const r=Ad(Li.h,rc.h,i),l=Ad(Li.s,rc.s,i),c=Ad(Li.l,rc.l,i);return this.setHSL(r,l,c),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){const i=this.r,r=this.g,l=this.b,c=e.elements;return this.r=c[0]*i+c[3]*r+c[6]*l,this.g=c[1]*i+c[4]*r+c[7]*l,this.b=c[2]*i+c[5]*r+c[8]*l,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,i=0){return this.r=e[i],this.g=e[i+1],this.b=e[i+2],this}toArray(e=[],i=0){return e[i]=this.r,e[i+1]=this.g,e[i+2]=this.b,e}fromBufferAttribute(e,i){return this.r=e.getX(i),this.g=e.getY(i),this.b=e.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Nn=new Te;Te.NAMES=fx;class hx extends vo{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Te(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Zy,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}}const dn=new Q,sc=new Yt;class Oi{constructor(e,i,r=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=i,this.count=e!==void 0?e.length/i:0,this.normalized=r,this.usage=sp,this.updateRange={offset:0,count:-1},this.gpuType=Ma,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,i,r){e*=this.itemSize,r*=i.itemSize;for(let l=0,c=this.itemSize;l<c;l++)this.array[e+l]=i.array[r+l];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let i=0,r=this.count;i<r;i++)sc.fromBufferAttribute(this,i),sc.applyMatrix3(e),this.setXY(i,sc.x,sc.y);else if(this.itemSize===3)for(let i=0,r=this.count;i<r;i++)dn.fromBufferAttribute(this,i),dn.applyMatrix3(e),this.setXYZ(i,dn.x,dn.y,dn.z);return this}applyMatrix4(e){for(let i=0,r=this.count;i<r;i++)dn.fromBufferAttribute(this,i),dn.applyMatrix4(e),this.setXYZ(i,dn.x,dn.y,dn.z);return this}applyNormalMatrix(e){for(let i=0,r=this.count;i<r;i++)dn.fromBufferAttribute(this,i),dn.applyNormalMatrix(e),this.setXYZ(i,dn.x,dn.y,dn.z);return this}transformDirection(e){for(let i=0,r=this.count;i<r;i++)dn.fromBufferAttribute(this,i),dn.transformDirection(e),this.setXYZ(i,dn.x,dn.y,dn.z);return this}set(e,i=0){return this.array.set(e,i),this}getComponent(e,i){let r=this.array[e*this.itemSize+i];return this.normalized&&(r=Sa(r,this.array)),r}setComponent(e,i,r){return this.normalized&&(r=Fe(r,this.array)),this.array[e*this.itemSize+i]=r,this}getX(e){let i=this.array[e*this.itemSize];return this.normalized&&(i=Sa(i,this.array)),i}setX(e,i){return this.normalized&&(i=Fe(i,this.array)),this.array[e*this.itemSize]=i,this}getY(e){let i=this.array[e*this.itemSize+1];return this.normalized&&(i=Sa(i,this.array)),i}setY(e,i){return this.normalized&&(i=Fe(i,this.array)),this.array[e*this.itemSize+1]=i,this}getZ(e){let i=this.array[e*this.itemSize+2];return this.normalized&&(i=Sa(i,this.array)),i}setZ(e,i){return this.normalized&&(i=Fe(i,this.array)),this.array[e*this.itemSize+2]=i,this}getW(e){let i=this.array[e*this.itemSize+3];return this.normalized&&(i=Sa(i,this.array)),i}setW(e,i){return this.normalized&&(i=Fe(i,this.array)),this.array[e*this.itemSize+3]=i,this}setXY(e,i,r){return e*=this.itemSize,this.normalized&&(i=Fe(i,this.array),r=Fe(r,this.array)),this.array[e+0]=i,this.array[e+1]=r,this}setXYZ(e,i,r,l){return e*=this.itemSize,this.normalized&&(i=Fe(i,this.array),r=Fe(r,this.array),l=Fe(l,this.array)),this.array[e+0]=i,this.array[e+1]=r,this.array[e+2]=l,this}setXYZW(e,i,r,l,c){return e*=this.itemSize,this.normalized&&(i=Fe(i,this.array),r=Fe(r,this.array),l=Fe(l,this.array),c=Fe(c,this.array)),this.array[e+0]=i,this.array[e+1]=r,this.array[e+2]=l,this.array[e+3]=c,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==sp&&(e.usage=this.usage),(this.updateRange.offset!==0||this.updateRange.count!==-1)&&(e.updateRange=this.updateRange),e}}class dx extends Oi{constructor(e,i,r){super(new Uint16Array(e),i,r)}}class px extends Oi{constructor(e,i,r){super(new Uint32Array(e),i,r)}}class Ta extends Oi{constructor(e,i,r){super(new Float32Array(e),i,r)}}let ET=0;const vi=new on,Gd=new Pn,Ks=new Q,si=new wl,pl=new wl,Mn=new Q;class wa extends Kr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ET++}),this.uuid=fr(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(rx(e)?px:dx)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,i){return this.attributes[e]=i,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,i,r=0){this.groups.push({start:e,count:i,materialIndex:r})}clearGroups(){this.groups=[]}setDrawRange(e,i){this.drawRange.start=e,this.drawRange.count=i}applyMatrix4(e){const i=this.attributes.position;i!==void 0&&(i.applyMatrix4(e),i.needsUpdate=!0);const r=this.attributes.normal;if(r!==void 0){const c=new ge().getNormalMatrix(e);r.applyNormalMatrix(c),r.needsUpdate=!0}const l=this.attributes.tangent;return l!==void 0&&(l.transformDirection(e),l.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return vi.makeRotationFromQuaternion(e),this.applyMatrix4(vi),this}rotateX(e){return vi.makeRotationX(e),this.applyMatrix4(vi),this}rotateY(e){return vi.makeRotationY(e),this.applyMatrix4(vi),this}rotateZ(e){return vi.makeRotationZ(e),this.applyMatrix4(vi),this}translate(e,i,r){return vi.makeTranslation(e,i,r),this.applyMatrix4(vi),this}scale(e,i,r){return vi.makeScale(e,i,r),this.applyMatrix4(vi),this}lookAt(e){return Gd.lookAt(e),Gd.updateMatrix(),this.applyMatrix4(Gd.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ks).negate(),this.translate(Ks.x,Ks.y,Ks.z),this}setFromPoints(e){const i=[];for(let r=0,l=e.length;r<l;r++){const c=e[r];i.push(c.x,c.y,c.z||0)}return this.setAttribute("position",new Ta(i,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new wl);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new Q(-1/0,-1/0,-1/0),new Q(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),i)for(let r=0,l=i.length;r<l;r++){const c=i[r];si.setFromBufferAttribute(c),this.morphTargetsRelative?(Mn.addVectors(this.boundingBox.min,si.min),this.boundingBox.expandByPoint(Mn),Mn.addVectors(this.boundingBox.max,si.max),this.boundingBox.expandByPoint(Mn)):(this.boundingBox.expandByPoint(si.min),this.boundingBox.expandByPoint(si.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gp);const e=this.attributes.position,i=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new Q,1/0);return}if(e){const r=this.boundingSphere.center;if(si.setFromBufferAttribute(e),i)for(let c=0,d=i.length;c<d;c++){const h=i[c];pl.setFromBufferAttribute(h),this.morphTargetsRelative?(Mn.addVectors(si.min,pl.min),si.expandByPoint(Mn),Mn.addVectors(si.max,pl.max),si.expandByPoint(Mn)):(si.expandByPoint(pl.min),si.expandByPoint(pl.max))}si.getCenter(r);let l=0;for(let c=0,d=e.count;c<d;c++)Mn.fromBufferAttribute(e,c),l=Math.max(l,r.distanceToSquared(Mn));if(i)for(let c=0,d=i.length;c<d;c++){const h=i[c],p=this.morphTargetsRelative;for(let g=0,v=h.count;g<v;g++)Mn.fromBufferAttribute(h,g),p&&(Ks.fromBufferAttribute(e,g),Mn.add(Ks)),l=Math.max(l,r.distanceToSquared(Mn))}this.boundingSphere.radius=Math.sqrt(l),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const e=this.index,i=this.attributes;if(e===null||i.position===void 0||i.normal===void 0||i.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const r=e.array,l=i.position.array,c=i.normal.array,d=i.uv.array,h=l.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Oi(new Float32Array(4*h),4));const p=this.getAttribute("tangent").array,g=[],v=[];for(let U=0;U<h;U++)g[U]=new Q,v[U]=new Q;const m=new Q,y=new Q,M=new Q,b=new Yt,T=new Yt,S=new Yt,x=new Q,z=new Q;function C(U,ct,vt){m.fromArray(l,U*3),y.fromArray(l,ct*3),M.fromArray(l,vt*3),b.fromArray(d,U*2),T.fromArray(d,ct*2),S.fromArray(d,vt*2),y.sub(m),M.sub(m),T.sub(b),S.sub(b);const et=1/(T.x*S.y-S.x*T.y);isFinite(et)&&(x.copy(y).multiplyScalar(S.y).addScaledVector(M,-T.y).multiplyScalar(et),z.copy(M).multiplyScalar(T.x).addScaledVector(y,-S.x).multiplyScalar(et),g[U].add(x),g[ct].add(x),g[vt].add(x),v[U].add(z),v[ct].add(z),v[vt].add(z))}let N=this.groups;N.length===0&&(N=[{start:0,count:r.length}]);for(let U=0,ct=N.length;U<ct;++U){const vt=N[U],et=vt.start,st=vt.count;for(let it=et,Z=et+st;it<Z;it+=3)C(r[it+0],r[it+1],r[it+2])}const I=new Q,G=new Q,D=new Q,K=new Q;function R(U){D.fromArray(c,U*3),K.copy(D);const ct=g[U];I.copy(ct),I.sub(D.multiplyScalar(D.dot(ct))).normalize(),G.crossVectors(K,ct);const et=G.dot(v[U])<0?-1:1;p[U*4]=I.x,p[U*4+1]=I.y,p[U*4+2]=I.z,p[U*4+3]=et}for(let U=0,ct=N.length;U<ct;++U){const vt=N[U],et=vt.start,st=vt.count;for(let it=et,Z=et+st;it<Z;it+=3)R(r[it+0]),R(r[it+1]),R(r[it+2])}}computeVertexNormals(){const e=this.index,i=this.getAttribute("position");if(i!==void 0){let r=this.getAttribute("normal");if(r===void 0)r=new Oi(new Float32Array(i.count*3),3),this.setAttribute("normal",r);else for(let y=0,M=r.count;y<M;y++)r.setXYZ(y,0,0,0);const l=new Q,c=new Q,d=new Q,h=new Q,p=new Q,g=new Q,v=new Q,m=new Q;if(e)for(let y=0,M=e.count;y<M;y+=3){const b=e.getX(y+0),T=e.getX(y+1),S=e.getX(y+2);l.fromBufferAttribute(i,b),c.fromBufferAttribute(i,T),d.fromBufferAttribute(i,S),v.subVectors(d,c),m.subVectors(l,c),v.cross(m),h.fromBufferAttribute(r,b),p.fromBufferAttribute(r,T),g.fromBufferAttribute(r,S),h.add(v),p.add(v),g.add(v),r.setXYZ(b,h.x,h.y,h.z),r.setXYZ(T,p.x,p.y,p.z),r.setXYZ(S,g.x,g.y,g.z)}else for(let y=0,M=i.count;y<M;y+=3)l.fromBufferAttribute(i,y+0),c.fromBufferAttribute(i,y+1),d.fromBufferAttribute(i,y+2),v.subVectors(d,c),m.subVectors(l,c),v.cross(m),r.setXYZ(y+0,v.x,v.y,v.z),r.setXYZ(y+1,v.x,v.y,v.z),r.setXYZ(y+2,v.x,v.y,v.z);this.normalizeNormals(),r.needsUpdate=!0}}normalizeNormals(){const e=this.attributes.normal;for(let i=0,r=e.count;i<r;i++)Mn.fromBufferAttribute(e,i),Mn.normalize(),e.setXYZ(i,Mn.x,Mn.y,Mn.z)}toNonIndexed(){function e(h,p){const g=h.array,v=h.itemSize,m=h.normalized,y=new g.constructor(p.length*v);let M=0,b=0;for(let T=0,S=p.length;T<S;T++){h.isInterleavedBufferAttribute?M=p[T]*h.data.stride+h.offset:M=p[T]*v;for(let x=0;x<v;x++)y[b++]=g[M++]}return new Oi(y,v,m)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const i=new wa,r=this.index.array,l=this.attributes;for(const h in l){const p=l[h],g=e(p,r);i.setAttribute(h,g)}const c=this.morphAttributes;for(const h in c){const p=[],g=c[h];for(let v=0,m=g.length;v<m;v++){const y=g[v],M=e(y,r);p.push(M)}i.morphAttributes[h]=p}i.morphTargetsRelative=this.morphTargetsRelative;const d=this.groups;for(let h=0,p=d.length;h<p;h++){const g=d[h];i.addGroup(g.start,g.count,g.materialIndex)}return i}toJSON(){const e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){const p=this.parameters;for(const g in p)p[g]!==void 0&&(e[g]=p[g]);return e}e.data={attributes:{}};const i=this.index;i!==null&&(e.data.index={type:i.array.constructor.name,array:Array.prototype.slice.call(i.array)});const r=this.attributes;for(const p in r){const g=r[p];e.data.attributes[p]=g.toJSON(e.data)}const l={};let c=!1;for(const p in this.morphAttributes){const g=this.morphAttributes[p],v=[];for(let m=0,y=g.length;m<y;m++){const M=g[m];v.push(M.toJSON(e.data))}v.length>0&&(l[p]=v,c=!0)}c&&(e.data.morphAttributes=l,e.data.morphTargetsRelative=this.morphTargetsRelative);const d=this.groups;d.length>0&&(e.data.groups=JSON.parse(JSON.stringify(d)));const h=this.boundingSphere;return h!==null&&(e.data.boundingSphere={center:h.center.toArray(),radius:h.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const i={};this.name=e.name;const r=e.index;r!==null&&this.setIndex(r.clone(i));const l=e.attributes;for(const g in l){const v=l[g];this.setAttribute(g,v.clone(i))}const c=e.morphAttributes;for(const g in c){const v=[],m=c[g];for(let y=0,M=m.length;y<M;y++)v.push(m[y].clone(i));this.morphAttributes[g]=v}this.morphTargetsRelative=e.morphTargetsRelative;const d=e.groups;for(let g=0,v=d.length;g<v;g++){const m=d[g];this.addGroup(m.start,m.count,m.materialIndex)}const h=e.boundingBox;h!==null&&(this.boundingBox=h.clone());const p=e.boundingSphere;return p!==null&&(this.boundingSphere=p.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const O_=new on,Fr=new ux,oc=new gp,P_=new Q,Qs=new Q,Js=new Q,$s=new Q,Vd=new Q,lc=new Q,uc=new Yt,cc=new Yt,fc=new Yt,z_=new Q,I_=new Q,B_=new Q,hc=new Q,dc=new Q;class Ve extends Pn{constructor(e=new wa,i=new hx){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=i,this.updateMorphTargets()}copy(e,i){return super.copy(e,i),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){const i=this.geometry.morphAttributes,r=Object.keys(i);if(r.length>0){const l=i[r[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,d=l.length;c<d;c++){const h=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[h]=c}}}}getVertexPosition(e,i){const r=this.geometry,l=r.attributes.position,c=r.morphAttributes.position,d=r.morphTargetsRelative;i.fromBufferAttribute(l,e);const h=this.morphTargetInfluences;if(c&&h){lc.set(0,0,0);for(let p=0,g=c.length;p<g;p++){const v=h[p],m=c[p];v!==0&&(Vd.fromBufferAttribute(m,e),d?lc.addScaledVector(Vd,v):lc.addScaledVector(Vd.sub(i),v))}i.add(lc)}return i}raycast(e,i){const r=this.geometry,l=this.material,c=this.matrixWorld;l!==void 0&&(r.boundingSphere===null&&r.computeBoundingSphere(),oc.copy(r.boundingSphere),oc.applyMatrix4(c),Fr.copy(e.ray).recast(e.near),!(oc.containsPoint(Fr.origin)===!1&&(Fr.intersectSphere(oc,P_)===null||Fr.origin.distanceToSquared(P_)>(e.far-e.near)**2))&&(O_.copy(c).invert(),Fr.copy(e.ray).applyMatrix4(O_),!(r.boundingBox!==null&&Fr.intersectsBox(r.boundingBox)===!1)&&this._computeIntersections(e,i,Fr)))}_computeIntersections(e,i,r){let l;const c=this.geometry,d=this.material,h=c.index,p=c.attributes.position,g=c.attributes.uv,v=c.attributes.uv1,m=c.attributes.normal,y=c.groups,M=c.drawRange;if(h!==null)if(Array.isArray(d))for(let b=0,T=y.length;b<T;b++){const S=y[b],x=d[S.materialIndex],z=Math.max(S.start,M.start),C=Math.min(h.count,Math.min(S.start+S.count,M.start+M.count));for(let N=z,I=C;N<I;N+=3){const G=h.getX(N),D=h.getX(N+1),K=h.getX(N+2);l=pc(this,x,e,r,g,v,m,G,D,K),l&&(l.faceIndex=Math.floor(N/3),l.face.materialIndex=S.materialIndex,i.push(l))}}else{const b=Math.max(0,M.start),T=Math.min(h.count,M.start+M.count);for(let S=b,x=T;S<x;S+=3){const z=h.getX(S),C=h.getX(S+1),N=h.getX(S+2);l=pc(this,d,e,r,g,v,m,z,C,N),l&&(l.faceIndex=Math.floor(S/3),i.push(l))}}else if(p!==void 0)if(Array.isArray(d))for(let b=0,T=y.length;b<T;b++){const S=y[b],x=d[S.materialIndex],z=Math.max(S.start,M.start),C=Math.min(p.count,Math.min(S.start+S.count,M.start+M.count));for(let N=z,I=C;N<I;N+=3){const G=N,D=N+1,K=N+2;l=pc(this,x,e,r,g,v,m,G,D,K),l&&(l.faceIndex=Math.floor(N/3),l.face.materialIndex=S.materialIndex,i.push(l))}}else{const b=Math.max(0,M.start),T=Math.min(p.count,M.start+M.count);for(let S=b,x=T;S<x;S+=3){const z=S,C=S+1,N=S+2;l=pc(this,d,e,r,g,v,m,z,C,N),l&&(l.faceIndex=Math.floor(S/3),i.push(l))}}}}function bT(o,e,i,r,l,c,d,h){let p;if(e.side===Kn?p=r.intersectTriangle(d,c,l,!0,h):p=r.intersectTriangle(l,c,d,e.side===Zi,h),p===null)return null;dc.copy(h),dc.applyMatrix4(o.matrixWorld);const g=i.ray.origin.distanceTo(dc);return g<i.near||g>i.far?null:{distance:g,point:dc.clone(),object:o}}function pc(o,e,i,r,l,c,d,h,p,g){o.getVertexPosition(h,Qs),o.getVertexPosition(p,Js),o.getVertexPosition(g,$s);const v=bT(o,e,i,r,Qs,Js,$s,hc);if(v){l&&(uc.fromBufferAttribute(l,h),cc.fromBufferAttribute(l,p),fc.fromBufferAttribute(l,g),v.uv=Si.getInterpolation(hc,Qs,Js,$s,uc,cc,fc,new Yt)),c&&(uc.fromBufferAttribute(c,h),cc.fromBufferAttribute(c,p),fc.fromBufferAttribute(c,g),v.uv1=Si.getInterpolation(hc,Qs,Js,$s,uc,cc,fc,new Yt),v.uv2=v.uv1),d&&(z_.fromBufferAttribute(d,h),I_.fromBufferAttribute(d,p),B_.fromBufferAttribute(d,g),v.normal=Si.getInterpolation(hc,Qs,Js,$s,z_,I_,B_,new Q),v.normal.dot(r.direction)>0&&v.normal.multiplyScalar(-1));const m={a:h,b:p,c:g,normal:new Q,materialIndex:0};Si.getNormal(Qs,Js,$s,m.normal),v.face=m}return v}class sn extends wa{constructor(e=1,i=1,r=1,l=1,c=1,d=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:i,depth:r,widthSegments:l,heightSegments:c,depthSegments:d};const h=this;l=Math.floor(l),c=Math.floor(c),d=Math.floor(d);const p=[],g=[],v=[],m=[];let y=0,M=0;b("z","y","x",-1,-1,r,i,e,d,c,0),b("z","y","x",1,-1,r,i,-e,d,c,1),b("x","z","y",1,1,e,r,i,l,d,2),b("x","z","y",1,-1,e,r,-i,l,d,3),b("x","y","z",1,-1,e,i,r,l,c,4),b("x","y","z",-1,-1,e,i,-r,l,c,5),this.setIndex(p),this.setAttribute("position",new Ta(g,3)),this.setAttribute("normal",new Ta(v,3)),this.setAttribute("uv",new Ta(m,2));function b(T,S,x,z,C,N,I,G,D,K,R){const U=N/D,ct=I/K,vt=N/2,et=I/2,st=G/2,it=D+1,Z=K+1;let J=0,tt=0;const pt=new Q;for(let ft=0;ft<Z;ft++){const at=ft*ct-et;for(let F=0;F<it;F++){const Et=F*U-vt;pt[T]=Et*z,pt[S]=at*C,pt[x]=st,g.push(pt.x,pt.y,pt.z),pt[T]=0,pt[S]=0,pt[x]=G>0?1:-1,v.push(pt.x,pt.y,pt.z),m.push(F/D),m.push(1-ft/K),J+=1}}for(let ft=0;ft<K;ft++)for(let at=0;at<D;at++){const F=y+at+it*ft,Et=y+at+it*(ft+1),w=y+(at+1)+it*(ft+1),X=y+(at+1)+it*ft;p.push(F,Et,X),p.push(Et,w,X),tt+=6}h.addGroup(M,tt,R),M+=tt,y+=J}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new sn(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}}function go(o){const e={};for(const i in o){e[i]={};for(const r in o[i]){const l=o[i][r];l&&(l.isColor||l.isMatrix3||l.isMatrix4||l.isVector2||l.isVector3||l.isVector4||l.isTexture||l.isQuaternion)?l.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[i][r]=null):e[i][r]=l.clone():Array.isArray(l)?e[i][r]=l.slice():e[i][r]=l}}return e}function Vn(o){const e={};for(let i=0;i<o.length;i++){const r=go(o[i]);for(const l in r)e[l]=r[l]}return e}function TT(o){const e=[];for(let i=0;i<o.length;i++)e.push(o[i].clone());return e}function mx(o){return o.getRenderTarget()===null?o.outputColorSpace:Ki}const gx={clone:go,merge:Vn};var AT=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,RT=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ra extends vo{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=AT,this.fragmentShader=RT,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=go(e.uniforms),this.uniformsGroups=TT(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){const i=super.toJSON(e);i.glslVersion=this.glslVersion,i.uniforms={};for(const l in this.uniforms){const d=this.uniforms[l].value;d&&d.isTexture?i.uniforms[l]={type:"t",value:d.toJSON(e).uuid}:d&&d.isColor?i.uniforms[l]={type:"c",value:d.getHex()}:d&&d.isVector2?i.uniforms[l]={type:"v2",value:d.toArray()}:d&&d.isVector3?i.uniforms[l]={type:"v3",value:d.toArray()}:d&&d.isVector4?i.uniforms[l]={type:"v4",value:d.toArray()}:d&&d.isMatrix3?i.uniforms[l]={type:"m3",value:d.toArray()}:d&&d.isMatrix4?i.uniforms[l]={type:"m4",value:d.toArray()}:i.uniforms[l]={value:d}}Object.keys(this.defines).length>0&&(i.defines=this.defines),i.vertexShader=this.vertexShader,i.fragmentShader=this.fragmentShader,i.lights=this.lights,i.clipping=this.clipping;const r={};for(const l in this.extensions)this.extensions[l]===!0&&(r[l]=!0);return Object.keys(r).length>0&&(i.extensions=r),i}}class vx extends Pn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new on,this.projectionMatrix=new on,this.projectionMatrixInverse=new on,this.coordinateSystem=Ea}copy(e,i){return super.copy(e,i),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return e.set(-i[8],-i[9],-i[10]).normalize()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,i){super.updateWorldMatrix(e,i),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class oi extends vx{constructor(e=50,i=1,r=.1,l=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=r,this.far=l,this.focus=10,this.aspect=i,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){const i=.5*this.getFilmHeight()/e;this.fov=lp*2*Math.atan(i),this.updateProjectionMatrix()}getFocalLength(){const e=Math.tan(Tc*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return lp*2*Math.atan(Math.tan(Tc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,i,r,l,c,d){this.aspect=e/i,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=r,this.view.offsetY=l,this.view.width=c,this.view.height=d,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=this.near;let i=e*Math.tan(Tc*.5*this.fov)/this.zoom,r=2*i,l=this.aspect*r,c=-.5*l;const d=this.view;if(this.view!==null&&this.view.enabled){const p=d.fullWidth,g=d.fullHeight;c+=d.offsetX*l/p,i-=d.offsetY*r/g,l*=d.width/p,r*=d.height/g}const h=this.filmOffset;h!==0&&(c+=e*h/this.getFilmWidth()),this.projectionMatrix.makePerspective(c,c+l,i,i-r,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.fov=this.fov,i.object.zoom=this.zoom,i.object.near=this.near,i.object.far=this.far,i.object.focus=this.focus,i.object.aspect=this.aspect,this.view!==null&&(i.object.view=Object.assign({},this.view)),i.object.filmGauge=this.filmGauge,i.object.filmOffset=this.filmOffset,i}}const to=-90,eo=1;class wT extends Pn{constructor(e,i,r){super(),this.type="CubeCamera",this.renderTarget=r,this.coordinateSystem=null;const l=new oi(to,eo,e,i);l.layers=this.layers,this.add(l);const c=new oi(to,eo,e,i);c.layers=this.layers,this.add(c);const d=new oi(to,eo,e,i);d.layers=this.layers,this.add(d);const h=new oi(to,eo,e,i);h.layers=this.layers,this.add(h);const p=new oi(to,eo,e,i);p.layers=this.layers,this.add(p);const g=new oi(to,eo,e,i);g.layers=this.layers,this.add(g)}updateCoordinateSystem(){const e=this.coordinateSystem,i=this.children.concat(),[r,l,c,d,h,p]=i;for(const g of i)this.remove(g);if(e===Ea)r.up.set(0,1,0),r.lookAt(1,0,0),l.up.set(0,1,0),l.lookAt(-1,0,0),c.up.set(0,0,-1),c.lookAt(0,1,0),d.up.set(0,0,1),d.lookAt(0,-1,0),h.up.set(0,1,0),h.lookAt(0,0,1),p.up.set(0,1,0),p.lookAt(0,0,-1);else if(e===Dc)r.up.set(0,-1,0),r.lookAt(-1,0,0),l.up.set(0,-1,0),l.lookAt(1,0,0),c.up.set(0,0,1),c.lookAt(0,1,0),d.up.set(0,0,-1),d.lookAt(0,-1,0),h.up.set(0,-1,0),h.lookAt(0,0,1),p.up.set(0,-1,0),p.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(const g of i)this.add(g),g.updateMatrixWorld()}update(e,i){this.parent===null&&this.updateMatrixWorld();const r=this.renderTarget;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());const[l,c,d,h,p,g]=this.children,v=e.getRenderTarget(),m=e.xr.enabled;e.xr.enabled=!1;const y=r.texture.generateMipmaps;r.texture.generateMipmaps=!1,e.setRenderTarget(r,0),e.render(i,l),e.setRenderTarget(r,1),e.render(i,c),e.setRenderTarget(r,2),e.render(i,d),e.setRenderTarget(r,3),e.render(i,h),e.setRenderTarget(r,4),e.render(i,p),r.texture.generateMipmaps=y,e.setRenderTarget(r,5),e.render(i,g),e.setRenderTarget(v),e.xr.enabled=m,r.texture.needsPMREMUpdate=!0}}class _x extends On{constructor(e,i,r,l,c,d,h,p,g,v){e=e!==void 0?e:[],i=i!==void 0?i:fo,super(e,i,r,l,c,d,h,p,g,v),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}}class CT extends Aa{constructor(e=1,i={}){super(e,e,i),this.isWebGLCubeRenderTarget=!0;const r={width:e,height:e,depth:1},l=[r,r,r,r,r,r];i.encoding!==void 0&&(Ml("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),i.colorSpace=i.encoding===qr?Ye:Yr),this.texture=new _x(l,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=i.generateMipmaps!==void 0?i.generateMipmaps:!1,this.texture.minFilter=i.minFilter!==void 0?i.minFilter:xi}fromEquirectangularTexture(e,i){this.texture.type=i.type,this.texture.colorSpace=i.colorSpace,this.texture.generateMipmaps=i.generateMipmaps,this.texture.minFilter=i.minFilter,this.texture.magFilter=i.magFilter;const r={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},l=new sn(5,5,5),c=new Ra({name:"CubemapFromEquirect",uniforms:go(r.uniforms),vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:Kn,blending:ba});c.uniforms.tEquirect.value=i;const d=new Ve(l,c),h=i.minFilter;return i.minFilter===Tl&&(i.minFilter=xi),new wT(1,10,this).update(e,d),i.minFilter=h,d.geometry.dispose(),d.material.dispose(),this}clear(e,i,r,l){const c=e.getRenderTarget();for(let d=0;d<6;d++)e.setRenderTarget(this,d),e.clear(i,r,l);e.setRenderTarget(c)}}const kd=new Q,DT=new Q,LT=new ge;class or{constructor(e=new Q(1,0,0),i=0){this.isPlane=!0,this.normal=e,this.constant=i}set(e,i){return this.normal.copy(e),this.constant=i,this}setComponents(e,i,r,l){return this.normal.set(e,i,r),this.constant=l,this}setFromNormalAndCoplanarPoint(e,i){return this.normal.copy(e),this.constant=-i.dot(this.normal),this}setFromCoplanarPoints(e,i,r){const l=kd.subVectors(r,i).cross(DT.subVectors(e,i)).normalize();return this.setFromNormalAndCoplanarPoint(l,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){const e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,i){return i.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,i){const r=e.delta(kd),l=this.normal.dot(r);if(l===0)return this.distanceToPoint(e.start)===0?i.copy(e.start):null;const c=-(e.start.dot(this.normal)+this.constant)/l;return c<0||c>1?null:i.copy(e.start).addScaledVector(r,c)}intersectsLine(e){const i=this.distanceToPoint(e.start),r=this.distanceToPoint(e.end);return i<0&&r>0||r<0&&i>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,i){const r=i||LT.getNormalMatrix(e),l=this.coplanarPoint(kd).applyMatrix4(e),c=this.normal.applyMatrix3(r).normalize();return this.constant=-l.dot(c),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Hr=new gp,mc=new Q;class vp{constructor(e=new or,i=new or,r=new or,l=new or,c=new or,d=new or){this.planes=[e,i,r,l,c,d]}set(e,i,r,l,c,d){const h=this.planes;return h[0].copy(e),h[1].copy(i),h[2].copy(r),h[3].copy(l),h[4].copy(c),h[5].copy(d),this}copy(e){const i=this.planes;for(let r=0;r<6;r++)i[r].copy(e.planes[r]);return this}setFromProjectionMatrix(e,i=Ea){const r=this.planes,l=e.elements,c=l[0],d=l[1],h=l[2],p=l[3],g=l[4],v=l[5],m=l[6],y=l[7],M=l[8],b=l[9],T=l[10],S=l[11],x=l[12],z=l[13],C=l[14],N=l[15];if(r[0].setComponents(p-c,y-g,S-M,N-x).normalize(),r[1].setComponents(p+c,y+g,S+M,N+x).normalize(),r[2].setComponents(p+d,y+v,S+b,N+z).normalize(),r[3].setComponents(p-d,y-v,S-b,N-z).normalize(),r[4].setComponents(p-h,y-m,S-T,N-C).normalize(),i===Ea)r[5].setComponents(p+h,y+m,S+T,N+C).normalize();else if(i===Dc)r[5].setComponents(h,m,T,C).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+i);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Hr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{const i=e.geometry;i.boundingSphere===null&&i.computeBoundingSphere(),Hr.copy(i.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Hr)}intersectsSprite(e){return Hr.center.set(0,0,0),Hr.radius=.7071067811865476,Hr.applyMatrix4(e.matrixWorld),this.intersectsSphere(Hr)}intersectsSphere(e){const i=this.planes,r=e.center,l=-e.radius;for(let c=0;c<6;c++)if(i[c].distanceToPoint(r)<l)return!1;return!0}intersectsBox(e){const i=this.planes;for(let r=0;r<6;r++){const l=i[r];if(mc.x=l.normal.x>0?e.max.x:e.min.x,mc.y=l.normal.y>0?e.max.y:e.min.y,mc.z=l.normal.z>0?e.max.z:e.min.z,l.distanceToPoint(mc)<0)return!1}return!0}containsPoint(e){const i=this.planes;for(let r=0;r<6;r++)if(i[r].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function yx(){let o=null,e=!1,i=null,r=null;function l(c,d){i(c,d),r=o.requestAnimationFrame(l)}return{start:function(){e!==!0&&i!==null&&(r=o.requestAnimationFrame(l),e=!0)},stop:function(){o.cancelAnimationFrame(r),e=!1},setAnimationLoop:function(c){i=c},setContext:function(c){o=c}}}function UT(o,e){const i=e.isWebGL2,r=new WeakMap;function l(g,v){const m=g.array,y=g.usage,M=o.createBuffer();o.bindBuffer(v,M),o.bufferData(v,m,y),g.onUploadCallback();let b;if(m instanceof Float32Array)b=o.FLOAT;else if(m instanceof Uint16Array)if(g.isFloat16BufferAttribute)if(i)b=o.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else b=o.UNSIGNED_SHORT;else if(m instanceof Int16Array)b=o.SHORT;else if(m instanceof Uint32Array)b=o.UNSIGNED_INT;else if(m instanceof Int32Array)b=o.INT;else if(m instanceof Int8Array)b=o.BYTE;else if(m instanceof Uint8Array)b=o.UNSIGNED_BYTE;else if(m instanceof Uint8ClampedArray)b=o.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+m);return{buffer:M,type:b,bytesPerElement:m.BYTES_PER_ELEMENT,version:g.version}}function c(g,v,m){const y=v.array,M=v.updateRange;o.bindBuffer(m,g),M.count===-1?o.bufferSubData(m,0,y):(i?o.bufferSubData(m,M.offset*y.BYTES_PER_ELEMENT,y,M.offset,M.count):o.bufferSubData(m,M.offset*y.BYTES_PER_ELEMENT,y.subarray(M.offset,M.offset+M.count)),M.count=-1),v.onUploadCallback()}function d(g){return g.isInterleavedBufferAttribute&&(g=g.data),r.get(g)}function h(g){g.isInterleavedBufferAttribute&&(g=g.data);const v=r.get(g);v&&(o.deleteBuffer(v.buffer),r.delete(g))}function p(g,v){if(g.isGLBufferAttribute){const y=r.get(g);(!y||y.version<g.version)&&r.set(g,{buffer:g.buffer,type:g.type,bytesPerElement:g.elementSize,version:g.version});return}g.isInterleavedBufferAttribute&&(g=g.data);const m=r.get(g);m===void 0?r.set(g,l(g,v)):m.version<g.version&&(c(m.buffer,g,v),m.version=g.version)}return{get:d,remove:h,update:p}}class _p extends wa{constructor(e=1,i=1,r=1,l=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:i,widthSegments:r,heightSegments:l};const c=e/2,d=i/2,h=Math.floor(r),p=Math.floor(l),g=h+1,v=p+1,m=e/h,y=i/p,M=[],b=[],T=[],S=[];for(let x=0;x<v;x++){const z=x*y-d;for(let C=0;C<g;C++){const N=C*m-c;b.push(N,-z,0),T.push(0,0,1),S.push(C/h),S.push(1-x/p)}}for(let x=0;x<p;x++)for(let z=0;z<h;z++){const C=z+g*x,N=z+g*(x+1),I=z+1+g*(x+1),G=z+1+g*x;M.push(C,N,G),M.push(N,I,G)}this.setIndex(M),this.setAttribute("position",new Ta(b,3)),this.setAttribute("normal",new Ta(T,3)),this.setAttribute("uv",new Ta(S,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new _p(e.width,e.height,e.widthSegments,e.heightSegments)}}var NT=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,OT=`#ifdef USE_ALPHAHASH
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
#endif`,PT=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,zT=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,IT=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,BT=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,FT=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometry.normal, geometry.viewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,HT=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,GT=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,VT=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,kT=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,jT=`#ifdef USE_IRIDESCENCE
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
#endif`,XT=`#ifdef USE_BUMPMAP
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
		vec3 vSigmaX = dFdx( surf_pos.xyz );
		vec3 vSigmaY = dFdy( surf_pos.xyz );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,WT=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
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
#endif`,qT=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,YT=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,ZT=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,KT=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,QT=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,JT=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,$T=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,t1=`#define PI 3.141592653589793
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
struct GeometricContext {
	vec3 position;
	vec3 normal;
	vec3 viewDir;
#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal;
#endif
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
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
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
} // validated`,e1=`#ifdef ENVMAP_TYPE_CUBE_UV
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
	#define cubeUV_v0 0.339
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_v1 0.276
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_v4 0.046
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_v5 0.016
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_v6 0.0038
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
#endif`,n1=`vec3 transformedNormal = objectNormal;
#ifdef USE_INSTANCING
	mat3 m = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( m[ 0 ], m[ 0 ] ), dot( m[ 1 ], m[ 1 ] ), dot( m[ 2 ], m[ 2 ] ) );
	transformedNormal = m * transformedNormal;
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	vec3 transformedTangent = ( modelViewMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,i1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,a1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,r1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,s1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,o1="gl_FragColor = linearToOutputTexel( gl_FragColor );",l1=`vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,u1=`#ifdef USE_ENVMAP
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
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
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
#endif`,c1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,f1=`#ifdef USE_ENVMAP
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
#endif`,h1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,d1=`#ifdef USE_ENVMAP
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
#endif`,p1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,m1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,g1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,v1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,_1=`#ifdef USE_GRADIENTMAP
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
}`,y1=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,x1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,S1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,M1=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in GeometricContext geometry, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometry.normal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in GeometricContext geometry, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,E1=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
uniform vec3 lightProbe[ 9 ];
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
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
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
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, const in GeometricContext geometry, out IncidentLight light ) {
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
	void getPointLightInfo( const in PointLight pointLight, const in GeometricContext geometry, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometry.position;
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
	void getSpotLightInfo( const in SpotLight spotLight, const in GeometricContext geometry, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometry.position;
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
#endif`,b1=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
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
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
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
#endif`,T1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,A1=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in GeometricContext geometry, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometry.normal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in GeometricContext geometry, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,R1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,w1=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in GeometricContext geometry, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometry.normal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometry.viewDir, geometry.normal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in GeometricContext geometry, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,C1=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( geometryNormal ) ), abs( dFdy( geometryNormal ) ) );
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
	anisotropyV /= material.anisotropy;
	material.anisotropy = saturate( material.anisotropy );
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x - tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x + tbn[ 0 ] * anisotropyV.y;
#endif`,D1=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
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
vec3 clearcoatSpecular = vec3( 0.0 );
vec3 sheenSpecular = vec3( 0.0 );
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
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in GeometricContext geometry, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometry.normal;
		vec3 viewDir = geometry.viewDir;
		vec3 position = geometry.position;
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
void RE_Direct_Physical( const in IncidentLight directLight, const in GeometricContext geometry, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometry.normal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometry.clearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecular += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometry.viewDir, geometry.clearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecular += irradiance * BRDF_Sheen( directLight.direction, geometry.viewDir, geometry.normal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometry.viewDir, geometry.normal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in GeometricContext geometry, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in GeometricContext geometry, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecular += clearcoatRadiance * EnvironmentBRDF( geometry.clearcoatNormal, geometry.viewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecular += irradiance * material.sheenColor * IBLSheenBRDF( geometry.normal, geometry.viewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometry.normal, geometry.viewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometry.normal, geometry.viewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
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
}`,L1=`
GeometricContext geometry;
geometry.position = - vViewPosition;
geometry.normal = normal;
geometry.viewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
#ifdef USE_CLEARCOAT
	geometry.clearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometry.viewDir ) );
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
		getPointLightInfo( pointLight, geometry, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometry, material, reflectedLight );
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
		getSpotLightInfo( spotLight, geometry, directLight );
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometry, material, reflectedLight );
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
		getDirectionalLightInfo( directionalLight, geometry, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometry, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometry, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	irradiance += getLightProbeIrradiance( lightProbe, geometry.normal );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometry.normal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,U1=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometry.normal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometry.viewDir, geometry.normal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometry.viewDir, geometry.normal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometry.viewDir, geometry.clearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,N1=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometry, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometry, material, reflectedLight );
#endif`,O1=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,P1=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,z1=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,I1=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,B1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,F1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,H1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,G1=`#if defined( USE_POINTS_UV )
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
#endif`,V1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,k1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,j1=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,X1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,W1=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,q1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,Y1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 geometryNormal = normal;`,Z1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,K1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Q1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,J1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,$1=`#ifdef USE_NORMALMAP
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
#endif`,tA=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = geometryNormal;
#endif`,eA=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,nA=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iA=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,aA=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,rA=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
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
}`,sA=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,oA=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,lA=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,uA=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,cA=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,fA=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,hA=`#if NUM_SPOT_LIGHT_COORDS > 0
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
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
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
		return shadow;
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
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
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
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,dA=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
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
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,pA=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,mA=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,gA=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,vA=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	uniform int boneTextureSize;
	mat4 getBoneMatrix( const in float i ) {
		float j = i * 4.0;
		float x = mod( j, float( boneTextureSize ) );
		float y = floor( j / float( boneTextureSize ) );
		float dx = 1.0 / float( boneTextureSize );
		float dy = 1.0 / float( boneTextureSize );
		y = dy * ( y + 0.5 );
		vec4 v1 = texture2D( boneTexture, vec2( dx * ( x + 0.5 ), y ) );
		vec4 v2 = texture2D( boneTexture, vec2( dx * ( x + 1.5 ), y ) );
		vec4 v3 = texture2D( boneTexture, vec2( dx * ( x + 2.5 ), y ) );
		vec4 v4 = texture2D( boneTexture, vec2( dx * ( x + 3.5 ), y ) );
		mat4 bone = mat4( v1, v2, v3, v4 );
		return bone;
	}
#endif`,_A=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,yA=`#ifdef USE_SKINNING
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
#endif`,xA=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,SA=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,MA=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,EA=`#ifndef saturate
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
vec3 OptimizedCineonToneMapping( vec3 color ) {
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,bA=`#ifdef USE_TRANSMISSION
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
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,TA=`#ifdef USE_TRANSMISSION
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
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,AA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,RA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,wA=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,CA=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const DA=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,LA=`uniform sampler2D t2D;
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
}`,UA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,NA=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,OA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,PA=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zA=`#include <common>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <skinbase_vertex>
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
}`,IA=`#if DEPTH_PACKING == 3200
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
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
	#endif
}`,BA=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <skinbase_vertex>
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
}`,FA=`#define DISTANCE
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,HA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,GA=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,VA=`uniform float scale;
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
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,kA=`uniform vec3 diffuse;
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
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,jA=`#include <common>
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
	#include <morphcolor_vertex>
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
}`,XA=`uniform vec3 diffuse;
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,WA=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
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
}`,qA=`#define LAMBERT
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,YA=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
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
	#include <morphcolor_vertex>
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
}`,ZA=`#define MATCAP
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,KA=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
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
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,QA=`#define NORMAL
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
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,JA=`#define PHONG
varying vec3 vViewPosition;
#include <common>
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
}`,$A=`#define PHONG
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,t2=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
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
	#include <morphcolor_vertex>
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
}`,e2=`#define STANDARD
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecular;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometry.clearcoatNormal, geometry.viewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + clearcoatSpecular * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,n2=`#define TOON
varying vec3 vViewPosition;
#include <common>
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
	#include <morphcolor_vertex>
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
}`,i2=`#define TOON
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,a2=`uniform float size;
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
}`,r2=`uniform vec3 diffuse;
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
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,s2=`#include <common>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <beginnormal_vertex>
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
}`,o2=`uniform vec3 color;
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
}`,l2=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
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
}`,u2=`uniform vec3 diffuse;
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
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,fe={alphahash_fragment:NT,alphahash_pars_fragment:OT,alphamap_fragment:PT,alphamap_pars_fragment:zT,alphatest_fragment:IT,alphatest_pars_fragment:BT,aomap_fragment:FT,aomap_pars_fragment:HT,begin_vertex:GT,beginnormal_vertex:VT,bsdfs:kT,iridescence_fragment:jT,bumpmap_pars_fragment:XT,clipping_planes_fragment:WT,clipping_planes_pars_fragment:qT,clipping_planes_pars_vertex:YT,clipping_planes_vertex:ZT,color_fragment:KT,color_pars_fragment:QT,color_pars_vertex:JT,color_vertex:$T,common:t1,cube_uv_reflection_fragment:e1,defaultnormal_vertex:n1,displacementmap_pars_vertex:i1,displacementmap_vertex:a1,emissivemap_fragment:r1,emissivemap_pars_fragment:s1,colorspace_fragment:o1,colorspace_pars_fragment:l1,envmap_fragment:u1,envmap_common_pars_fragment:c1,envmap_pars_fragment:f1,envmap_pars_vertex:h1,envmap_physical_pars_fragment:b1,envmap_vertex:d1,fog_vertex:p1,fog_pars_vertex:m1,fog_fragment:g1,fog_pars_fragment:v1,gradientmap_pars_fragment:_1,lightmap_fragment:y1,lightmap_pars_fragment:x1,lights_lambert_fragment:S1,lights_lambert_pars_fragment:M1,lights_pars_begin:E1,lights_toon_fragment:T1,lights_toon_pars_fragment:A1,lights_phong_fragment:R1,lights_phong_pars_fragment:w1,lights_physical_fragment:C1,lights_physical_pars_fragment:D1,lights_fragment_begin:L1,lights_fragment_maps:U1,lights_fragment_end:N1,logdepthbuf_fragment:O1,logdepthbuf_pars_fragment:P1,logdepthbuf_pars_vertex:z1,logdepthbuf_vertex:I1,map_fragment:B1,map_pars_fragment:F1,map_particle_fragment:H1,map_particle_pars_fragment:G1,metalnessmap_fragment:V1,metalnessmap_pars_fragment:k1,morphcolor_vertex:j1,morphnormal_vertex:X1,morphtarget_pars_vertex:W1,morphtarget_vertex:q1,normal_fragment_begin:Y1,normal_fragment_maps:Z1,normal_pars_fragment:K1,normal_pars_vertex:Q1,normal_vertex:J1,normalmap_pars_fragment:$1,clearcoat_normal_fragment_begin:tA,clearcoat_normal_fragment_maps:eA,clearcoat_pars_fragment:nA,iridescence_pars_fragment:iA,opaque_fragment:aA,packing:rA,premultiplied_alpha_fragment:sA,project_vertex:oA,dithering_fragment:lA,dithering_pars_fragment:uA,roughnessmap_fragment:cA,roughnessmap_pars_fragment:fA,shadowmap_pars_fragment:hA,shadowmap_pars_vertex:dA,shadowmap_vertex:pA,shadowmask_pars_fragment:mA,skinbase_vertex:gA,skinning_pars_vertex:vA,skinning_vertex:_A,skinnormal_vertex:yA,specularmap_fragment:xA,specularmap_pars_fragment:SA,tonemapping_fragment:MA,tonemapping_pars_fragment:EA,transmission_fragment:bA,transmission_pars_fragment:TA,uv_pars_fragment:AA,uv_pars_vertex:RA,uv_vertex:wA,worldpos_vertex:CA,background_vert:DA,background_frag:LA,backgroundCube_vert:UA,backgroundCube_frag:NA,cube_vert:OA,cube_frag:PA,depth_vert:zA,depth_frag:IA,distanceRGBA_vert:BA,distanceRGBA_frag:FA,equirect_vert:HA,equirect_frag:GA,linedashed_vert:VA,linedashed_frag:kA,meshbasic_vert:jA,meshbasic_frag:XA,meshlambert_vert:WA,meshlambert_frag:qA,meshmatcap_vert:YA,meshmatcap_frag:ZA,meshnormal_vert:KA,meshnormal_frag:QA,meshphong_vert:JA,meshphong_frag:$A,meshphysical_vert:t2,meshphysical_frag:e2,meshtoon_vert:n2,meshtoon_frag:i2,points_vert:a2,points_frag:r2,shadow_vert:s2,shadow_frag:o2,sprite_vert:l2,sprite_frag:u2},Ht={common:{diffuse:{value:new Te(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ge},alphaMap:{value:null},alphaMapTransform:{value:new ge},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ge}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ge}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ge}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ge},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ge},normalScale:{value:new Yt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ge},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ge}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ge}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ge}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Te(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Te(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ge},alphaTest:{value:0},uvTransform:{value:new ge}},sprite:{diffuse:{value:new Te(16777215)},opacity:{value:1},center:{value:new Yt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ge},alphaMap:{value:null},alphaMapTransform:{value:new ge},alphaTest:{value:0}}},Yi={basic:{uniforms:Vn([Ht.common,Ht.specularmap,Ht.envmap,Ht.aomap,Ht.lightmap,Ht.fog]),vertexShader:fe.meshbasic_vert,fragmentShader:fe.meshbasic_frag},lambert:{uniforms:Vn([Ht.common,Ht.specularmap,Ht.envmap,Ht.aomap,Ht.lightmap,Ht.emissivemap,Ht.bumpmap,Ht.normalmap,Ht.displacementmap,Ht.fog,Ht.lights,{emissive:{value:new Te(0)}}]),vertexShader:fe.meshlambert_vert,fragmentShader:fe.meshlambert_frag},phong:{uniforms:Vn([Ht.common,Ht.specularmap,Ht.envmap,Ht.aomap,Ht.lightmap,Ht.emissivemap,Ht.bumpmap,Ht.normalmap,Ht.displacementmap,Ht.fog,Ht.lights,{emissive:{value:new Te(0)},specular:{value:new Te(1118481)},shininess:{value:30}}]),vertexShader:fe.meshphong_vert,fragmentShader:fe.meshphong_frag},standard:{uniforms:Vn([Ht.common,Ht.envmap,Ht.aomap,Ht.lightmap,Ht.emissivemap,Ht.bumpmap,Ht.normalmap,Ht.displacementmap,Ht.roughnessmap,Ht.metalnessmap,Ht.fog,Ht.lights,{emissive:{value:new Te(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag},toon:{uniforms:Vn([Ht.common,Ht.aomap,Ht.lightmap,Ht.emissivemap,Ht.bumpmap,Ht.normalmap,Ht.displacementmap,Ht.gradientmap,Ht.fog,Ht.lights,{emissive:{value:new Te(0)}}]),vertexShader:fe.meshtoon_vert,fragmentShader:fe.meshtoon_frag},matcap:{uniforms:Vn([Ht.common,Ht.bumpmap,Ht.normalmap,Ht.displacementmap,Ht.fog,{matcap:{value:null}}]),vertexShader:fe.meshmatcap_vert,fragmentShader:fe.meshmatcap_frag},points:{uniforms:Vn([Ht.points,Ht.fog]),vertexShader:fe.points_vert,fragmentShader:fe.points_frag},dashed:{uniforms:Vn([Ht.common,Ht.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:fe.linedashed_vert,fragmentShader:fe.linedashed_frag},depth:{uniforms:Vn([Ht.common,Ht.displacementmap]),vertexShader:fe.depth_vert,fragmentShader:fe.depth_frag},normal:{uniforms:Vn([Ht.common,Ht.bumpmap,Ht.normalmap,Ht.displacementmap,{opacity:{value:1}}]),vertexShader:fe.meshnormal_vert,fragmentShader:fe.meshnormal_frag},sprite:{uniforms:Vn([Ht.sprite,Ht.fog]),vertexShader:fe.sprite_vert,fragmentShader:fe.sprite_frag},background:{uniforms:{uvTransform:{value:new ge},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:fe.background_vert,fragmentShader:fe.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:fe.backgroundCube_vert,fragmentShader:fe.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:fe.cube_vert,fragmentShader:fe.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:fe.equirect_vert,fragmentShader:fe.equirect_frag},distanceRGBA:{uniforms:Vn([Ht.common,Ht.displacementmap,{referencePosition:{value:new Q},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:fe.distanceRGBA_vert,fragmentShader:fe.distanceRGBA_frag},shadow:{uniforms:Vn([Ht.lights,Ht.fog,{color:{value:new Te(0)},opacity:{value:1}}]),vertexShader:fe.shadow_vert,fragmentShader:fe.shadow_frag}};Yi.physical={uniforms:Vn([Yi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ge},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ge},clearcoatNormalScale:{value:new Yt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ge},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ge},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ge},sheen:{value:0},sheenColor:{value:new Te(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ge},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ge},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ge},transmissionSamplerSize:{value:new Yt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ge},attenuationDistance:{value:0},attenuationColor:{value:new Te(0)},specularColor:{value:new Te(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ge},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ge},anisotropyVector:{value:new Yt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ge}}]),vertexShader:fe.meshphysical_vert,fragmentShader:fe.meshphysical_frag};const gc={r:0,b:0,g:0};function c2(o,e,i,r,l,c,d){const h=new Te(0);let p=c===!0?0:1,g,v,m=null,y=0,M=null;function b(S,x){let z=!1,C=x.isScene===!0?x.background:null;C&&C.isTexture&&(C=(x.backgroundBlurriness>0?i:e).get(C)),C===null?T(h,p):C&&C.isColor&&(T(C,1),z=!0);const N=o.xr.getEnvironmentBlendMode();N==="additive"?r.buffers.color.setClear(0,0,0,1,d):N==="alpha-blend"&&r.buffers.color.setClear(0,0,0,0,d),(o.autoClear||z)&&o.clear(o.autoClearColor,o.autoClearDepth,o.autoClearStencil),C&&(C.isCubeTexture||C.mapping===Oc)?(v===void 0&&(v=new Ve(new sn(1,1,1),new Ra({name:"BackgroundCubeMaterial",uniforms:go(Yi.backgroundCube.uniforms),vertexShader:Yi.backgroundCube.vertexShader,fragmentShader:Yi.backgroundCube.fragmentShader,side:Kn,depthTest:!1,depthWrite:!1,fog:!1})),v.geometry.deleteAttribute("normal"),v.geometry.deleteAttribute("uv"),v.onBeforeRender=function(I,G,D){this.matrixWorld.copyPosition(D.matrixWorld)},Object.defineProperty(v.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),l.update(v)),v.material.uniforms.envMap.value=C,v.material.uniforms.flipEnvMap.value=C.isCubeTexture&&C.isRenderTargetTexture===!1?-1:1,v.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,v.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,v.material.toneMapped=C.colorSpace!==Ye,(m!==C||y!==C.version||M!==o.toneMapping)&&(v.material.needsUpdate=!0,m=C,y=C.version,M=o.toneMapping),v.layers.enableAll(),S.unshift(v,v.geometry,v.material,0,0,null)):C&&C.isTexture&&(g===void 0&&(g=new Ve(new _p(2,2),new Ra({name:"BackgroundMaterial",uniforms:go(Yi.background.uniforms),vertexShader:Yi.background.vertexShader,fragmentShader:Yi.background.fragmentShader,side:Zi,depthTest:!1,depthWrite:!1,fog:!1})),g.geometry.deleteAttribute("normal"),Object.defineProperty(g.material,"map",{get:function(){return this.uniforms.t2D.value}}),l.update(g)),g.material.uniforms.t2D.value=C,g.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,g.material.toneMapped=C.colorSpace!==Ye,C.matrixAutoUpdate===!0&&C.updateMatrix(),g.material.uniforms.uvTransform.value.copy(C.matrix),(m!==C||y!==C.version||M!==o.toneMapping)&&(g.material.needsUpdate=!0,m=C,y=C.version,M=o.toneMapping),g.layers.enableAll(),S.unshift(g,g.geometry,g.material,0,0,null))}function T(S,x){S.getRGB(gc,mx(o)),r.buffers.color.setClear(gc.r,gc.g,gc.b,x,d)}return{getClearColor:function(){return h},setClearColor:function(S,x=1){h.set(S),p=x,T(h,p)},getClearAlpha:function(){return p},setClearAlpha:function(S){p=S,T(h,p)},render:b}}function f2(o,e,i,r){const l=o.getParameter(o.MAX_VERTEX_ATTRIBS),c=r.isWebGL2?null:e.get("OES_vertex_array_object"),d=r.isWebGL2||c!==null,h={},p=S(null);let g=p,v=!1;function m(st,it,Z,J,tt){let pt=!1;if(d){const ft=T(J,Z,it);g!==ft&&(g=ft,M(g.object)),pt=x(st,J,Z,tt),pt&&z(st,J,Z,tt)}else{const ft=it.wireframe===!0;(g.geometry!==J.id||g.program!==Z.id||g.wireframe!==ft)&&(g.geometry=J.id,g.program=Z.id,g.wireframe=ft,pt=!0)}tt!==null&&i.update(tt,o.ELEMENT_ARRAY_BUFFER),(pt||v)&&(v=!1,K(st,it,Z,J),tt!==null&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,i.get(tt).buffer))}function y(){return r.isWebGL2?o.createVertexArray():c.createVertexArrayOES()}function M(st){return r.isWebGL2?o.bindVertexArray(st):c.bindVertexArrayOES(st)}function b(st){return r.isWebGL2?o.deleteVertexArray(st):c.deleteVertexArrayOES(st)}function T(st,it,Z){const J=Z.wireframe===!0;let tt=h[st.id];tt===void 0&&(tt={},h[st.id]=tt);let pt=tt[it.id];pt===void 0&&(pt={},tt[it.id]=pt);let ft=pt[J];return ft===void 0&&(ft=S(y()),pt[J]=ft),ft}function S(st){const it=[],Z=[],J=[];for(let tt=0;tt<l;tt++)it[tt]=0,Z[tt]=0,J[tt]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:it,enabledAttributes:Z,attributeDivisors:J,object:st,attributes:{},index:null}}function x(st,it,Z,J){const tt=g.attributes,pt=it.attributes;let ft=0;const at=Z.getAttributes();for(const F in at)if(at[F].location>=0){const w=tt[F];let X=pt[F];if(X===void 0&&(F==="instanceMatrix"&&st.instanceMatrix&&(X=st.instanceMatrix),F==="instanceColor"&&st.instanceColor&&(X=st.instanceColor)),w===void 0||w.attribute!==X||X&&w.data!==X.data)return!0;ft++}return g.attributesNum!==ft||g.index!==J}function z(st,it,Z,J){const tt={},pt=it.attributes;let ft=0;const at=Z.getAttributes();for(const F in at)if(at[F].location>=0){let w=pt[F];w===void 0&&(F==="instanceMatrix"&&st.instanceMatrix&&(w=st.instanceMatrix),F==="instanceColor"&&st.instanceColor&&(w=st.instanceColor));const X={};X.attribute=w,w&&w.data&&(X.data=w.data),tt[F]=X,ft++}g.attributes=tt,g.attributesNum=ft,g.index=J}function C(){const st=g.newAttributes;for(let it=0,Z=st.length;it<Z;it++)st[it]=0}function N(st){I(st,0)}function I(st,it){const Z=g.newAttributes,J=g.enabledAttributes,tt=g.attributeDivisors;Z[st]=1,J[st]===0&&(o.enableVertexAttribArray(st),J[st]=1),tt[st]!==it&&((r.isWebGL2?o:e.get("ANGLE_instanced_arrays"))[r.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](st,it),tt[st]=it)}function G(){const st=g.newAttributes,it=g.enabledAttributes;for(let Z=0,J=it.length;Z<J;Z++)it[Z]!==st[Z]&&(o.disableVertexAttribArray(Z),it[Z]=0)}function D(st,it,Z,J,tt,pt,ft){ft===!0?o.vertexAttribIPointer(st,it,Z,tt,pt):o.vertexAttribPointer(st,it,Z,J,tt,pt)}function K(st,it,Z,J){if(r.isWebGL2===!1&&(st.isInstancedMesh||J.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;C();const tt=J.attributes,pt=Z.getAttributes(),ft=it.defaultAttributeValues;for(const at in pt){const F=pt[at];if(F.location>=0){let Et=tt[at];if(Et===void 0&&(at==="instanceMatrix"&&st.instanceMatrix&&(Et=st.instanceMatrix),at==="instanceColor"&&st.instanceColor&&(Et=st.instanceColor)),Et!==void 0){const w=Et.normalized,X=Et.itemSize,St=i.get(Et);if(St===void 0)continue;const xt=St.buffer,Lt=St.type,Gt=St.bytesPerElement,$t=r.isWebGL2===!0&&(Lt===o.INT||Lt===o.UNSIGNED_INT||Et.gpuType===Qy);if(Et.isInterleavedBufferAttribute){const bt=Et.data,V=bt.stride,Tt=Et.offset;if(bt.isInstancedInterleavedBuffer){for(let zt=0;zt<F.locationSize;zt++)I(F.location+zt,bt.meshPerAttribute);st.isInstancedMesh!==!0&&J._maxInstanceCount===void 0&&(J._maxInstanceCount=bt.meshPerAttribute*bt.count)}else for(let zt=0;zt<F.locationSize;zt++)N(F.location+zt);o.bindBuffer(o.ARRAY_BUFFER,xt);for(let zt=0;zt<F.locationSize;zt++)D(F.location+zt,X/F.locationSize,Lt,w,V*Gt,(Tt+X/F.locationSize*zt)*Gt,$t)}else{if(Et.isInstancedBufferAttribute){for(let bt=0;bt<F.locationSize;bt++)I(F.location+bt,Et.meshPerAttribute);st.isInstancedMesh!==!0&&J._maxInstanceCount===void 0&&(J._maxInstanceCount=Et.meshPerAttribute*Et.count)}else for(let bt=0;bt<F.locationSize;bt++)N(F.location+bt);o.bindBuffer(o.ARRAY_BUFFER,xt);for(let bt=0;bt<F.locationSize;bt++)D(F.location+bt,X/F.locationSize,Lt,w,X*Gt,X/F.locationSize*bt*Gt,$t)}}else if(ft!==void 0){const w=ft[at];if(w!==void 0)switch(w.length){case 2:o.vertexAttrib2fv(F.location,w);break;case 3:o.vertexAttrib3fv(F.location,w);break;case 4:o.vertexAttrib4fv(F.location,w);break;default:o.vertexAttrib1fv(F.location,w)}}}}G()}function R(){vt();for(const st in h){const it=h[st];for(const Z in it){const J=it[Z];for(const tt in J)b(J[tt].object),delete J[tt];delete it[Z]}delete h[st]}}function U(st){if(h[st.id]===void 0)return;const it=h[st.id];for(const Z in it){const J=it[Z];for(const tt in J)b(J[tt].object),delete J[tt];delete it[Z]}delete h[st.id]}function ct(st){for(const it in h){const Z=h[it];if(Z[st.id]===void 0)continue;const J=Z[st.id];for(const tt in J)b(J[tt].object),delete J[tt];delete Z[st.id]}}function vt(){et(),v=!0,g!==p&&(g=p,M(g.object))}function et(){p.geometry=null,p.program=null,p.wireframe=!1}return{setup:m,reset:vt,resetDefaultState:et,dispose:R,releaseStatesOfGeometry:U,releaseStatesOfProgram:ct,initAttributes:C,enableAttribute:N,disableUnusedAttributes:G}}function h2(o,e,i,r){const l=r.isWebGL2;let c;function d(g){c=g}function h(g,v){o.drawArrays(c,g,v),i.update(v,c,1)}function p(g,v,m){if(m===0)return;let y,M;if(l)y=o,M="drawArraysInstanced";else if(y=e.get("ANGLE_instanced_arrays"),M="drawArraysInstancedANGLE",y===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}y[M](c,g,v,m),i.update(v,c,m)}this.setMode=d,this.render=h,this.renderInstances=p}function d2(o,e,i){let r;function l(){if(r!==void 0)return r;if(e.has("EXT_texture_filter_anisotropic")===!0){const D=e.get("EXT_texture_filter_anisotropic");r=o.getParameter(D.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function c(D){if(D==="highp"){if(o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.HIGH_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.HIGH_FLOAT).precision>0)return"highp";D="mediump"}return D==="mediump"&&o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.MEDIUM_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const d=typeof WebGL2RenderingContext<"u"&&o.constructor.name==="WebGL2RenderingContext";let h=i.precision!==void 0?i.precision:"highp";const p=c(h);p!==h&&(console.warn("THREE.WebGLRenderer:",h,"not supported, using",p,"instead."),h=p);const g=d||e.has("WEBGL_draw_buffers"),v=i.logarithmicDepthBuffer===!0,m=o.getParameter(o.MAX_TEXTURE_IMAGE_UNITS),y=o.getParameter(o.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=o.getParameter(o.MAX_TEXTURE_SIZE),b=o.getParameter(o.MAX_CUBE_MAP_TEXTURE_SIZE),T=o.getParameter(o.MAX_VERTEX_ATTRIBS),S=o.getParameter(o.MAX_VERTEX_UNIFORM_VECTORS),x=o.getParameter(o.MAX_VARYING_VECTORS),z=o.getParameter(o.MAX_FRAGMENT_UNIFORM_VECTORS),C=y>0,N=d||e.has("OES_texture_float"),I=C&&N,G=d?o.getParameter(o.MAX_SAMPLES):0;return{isWebGL2:d,drawBuffers:g,getMaxAnisotropy:l,getMaxPrecision:c,precision:h,logarithmicDepthBuffer:v,maxTextures:m,maxVertexTextures:y,maxTextureSize:M,maxCubemapSize:b,maxAttributes:T,maxVertexUniforms:S,maxVaryings:x,maxFragmentUniforms:z,vertexTextures:C,floatFragmentTextures:N,floatVertexTextures:I,maxSamples:G}}function p2(o){const e=this;let i=null,r=0,l=!1,c=!1;const d=new or,h=new ge,p={value:null,needsUpdate:!1};this.uniform=p,this.numPlanes=0,this.numIntersection=0,this.init=function(m,y){const M=m.length!==0||y||r!==0||l;return l=y,r=m.length,M},this.beginShadows=function(){c=!0,v(null)},this.endShadows=function(){c=!1},this.setGlobalState=function(m,y){i=v(m,y,0)},this.setState=function(m,y,M){const b=m.clippingPlanes,T=m.clipIntersection,S=m.clipShadows,x=o.get(m);if(!l||b===null||b.length===0||c&&!S)c?v(null):g();else{const z=c?0:r,C=z*4;let N=x.clippingState||null;p.value=N,N=v(b,y,C,M);for(let I=0;I!==C;++I)N[I]=i[I];x.clippingState=N,this.numIntersection=T?this.numPlanes:0,this.numPlanes+=z}};function g(){p.value!==i&&(p.value=i,p.needsUpdate=r>0),e.numPlanes=r,e.numIntersection=0}function v(m,y,M,b){const T=m!==null?m.length:0;let S=null;if(T!==0){if(S=p.value,b!==!0||S===null){const x=M+T*4,z=y.matrixWorldInverse;h.getNormalMatrix(z),(S===null||S.length<x)&&(S=new Float32Array(x));for(let C=0,N=M;C!==T;++C,N+=4)d.copy(m[C]).applyMatrix4(z,h),d.normal.toArray(S,N),S[N+3]=d.constant}p.value=S,p.needsUpdate=!0}return e.numPlanes=T,e.numIntersection=0,S}}function m2(o){let e=new WeakMap;function i(d,h){return h===Cc?d.mapping=fo:h===ip&&(d.mapping=ho),d}function r(d){if(d&&d.isTexture&&d.isRenderTargetTexture===!1){const h=d.mapping;if(h===Cc||h===ip)if(e.has(d)){const p=e.get(d).texture;return i(p,d.mapping)}else{const p=d.image;if(p&&p.height>0){const g=new CT(p.height/2);return g.fromEquirectangularTexture(o,d),e.set(d,g),d.addEventListener("dispose",l),i(g.texture,d.mapping)}else return null}}return d}function l(d){const h=d.target;h.removeEventListener("dispose",l);const p=e.get(h);p!==void 0&&(e.delete(h),p.dispose())}function c(){e=new WeakMap}return{get:r,dispose:c}}class xx extends vx{constructor(e=-1,i=1,r=1,l=-1,c=.1,d=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=i,this.top=r,this.bottom=l,this.near=c,this.far=d,this.updateProjectionMatrix()}copy(e,i){return super.copy(e,i),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,i,r,l,c,d){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=i,this.view.offsetX=r,this.view.offsetY=l,this.view.width=c,this.view.height=d,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const e=(this.right-this.left)/(2*this.zoom),i=(this.top-this.bottom)/(2*this.zoom),r=(this.right+this.left)/2,l=(this.top+this.bottom)/2;let c=r-e,d=r+e,h=l+i,p=l-i;if(this.view!==null&&this.view.enabled){const g=(this.right-this.left)/this.view.fullWidth/this.zoom,v=(this.top-this.bottom)/this.view.fullHeight/this.zoom;c+=g*this.view.offsetX,d=c+g*this.view.width,h-=v*this.view.offsetY,p=h-v*this.view.height}this.projectionMatrix.makeOrthographic(c,d,h,p,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){const i=super.toJSON(e);return i.object.zoom=this.zoom,i.object.left=this.left,i.object.right=this.right,i.object.top=this.top,i.object.bottom=this.bottom,i.object.near=this.near,i.object.far=this.far,this.view!==null&&(i.object.view=Object.assign({},this.view)),i}}const lo=4,F_=[.125,.215,.35,.446,.526,.582],jr=20,jd=new xx,H_=new Te;let Xd=null;const kr=(1+Math.sqrt(5))/2,no=1/kr,G_=[new Q(1,1,1),new Q(-1,1,1),new Q(1,1,-1),new Q(-1,1,-1),new Q(0,kr,no),new Q(0,kr,-no),new Q(no,0,kr),new Q(-no,0,kr),new Q(kr,no,0),new Q(-kr,no,0)];class V_{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,i=0,r=.1,l=100){Xd=this._renderer.getRenderTarget(),this._setSize(256);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(e,r,l,c),i>0&&this._blur(c,0,0,i),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(e,i=null){return this._fromTexture(e,i)}fromCubemap(e,i=null){return this._fromTexture(e,i)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=X_(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=j_(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Xd),e.scissorTest=!1,vc(e,0,0,e.width,e.height)}_fromTexture(e,i){e.mapping===fo||e.mapping===ho?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Xd=this._renderer.getRenderTarget();const r=i||this._allocateTargets();return this._textureToCubeUV(e,r),this._applyPMREM(r),this._cleanup(r),r}_allocateTargets(){const e=3*Math.max(this._cubeSize,112),i=4*this._cubeSize,r={magFilter:xi,minFilter:xi,generateMipmaps:!1,type:po,format:Ni,colorSpace:Ki,depthBuffer:!1},l=k_(e,i,r);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==i){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=k_(e,i,r);const{_lodMax:c}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=g2(c)),this._blurMaterial=v2(c,e,i)}return l}_compileMaterial(e){const i=new Ve(this._lodPlanes[0],e);this._renderer.compile(i,jd)}_sceneToCubeUV(e,i,r,l){const h=new oi(90,1,i,r),p=[1,-1,1,1,1,1],g=[1,1,1,-1,-1,-1],v=this._renderer,m=v.autoClear,y=v.toneMapping;v.getClearColor(H_),v.toneMapping=ur,v.autoClear=!1;const M=new hx({name:"PMREM.Background",side:Kn,depthWrite:!1,depthTest:!1}),b=new Ve(new sn,M);let T=!1;const S=e.background;S?S.isColor&&(M.color.copy(S),e.background=null,T=!0):(M.color.copy(H_),T=!0);for(let x=0;x<6;x++){const z=x%3;z===0?(h.up.set(0,p[x],0),h.lookAt(g[x],0,0)):z===1?(h.up.set(0,0,p[x]),h.lookAt(0,g[x],0)):(h.up.set(0,p[x],0),h.lookAt(0,0,g[x]));const C=this._cubeSize;vc(l,z*C,x>2?C:0,C,C),v.setRenderTarget(l),T&&v.render(b,h),v.render(e,h)}b.geometry.dispose(),b.material.dispose(),v.toneMapping=y,v.autoClear=m,e.background=S}_textureToCubeUV(e,i){const r=this._renderer,l=e.mapping===fo||e.mapping===ho;l?(this._cubemapMaterial===null&&(this._cubemapMaterial=X_()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=j_());const c=l?this._cubemapMaterial:this._equirectMaterial,d=new Ve(this._lodPlanes[0],c),h=c.uniforms;h.envMap.value=e;const p=this._cubeSize;vc(i,0,0,3*p,2*p),r.setRenderTarget(i),r.render(d,jd)}_applyPMREM(e){const i=this._renderer,r=i.autoClear;i.autoClear=!1;for(let l=1;l<this._lodPlanes.length;l++){const c=Math.sqrt(this._sigmas[l]*this._sigmas[l]-this._sigmas[l-1]*this._sigmas[l-1]),d=G_[(l-1)%G_.length];this._blur(e,l-1,l,c,d)}i.autoClear=r}_blur(e,i,r,l,c){const d=this._pingPongRenderTarget;this._halfBlur(e,d,i,r,l,"latitudinal",c),this._halfBlur(d,e,r,r,l,"longitudinal",c)}_halfBlur(e,i,r,l,c,d,h){const p=this._renderer,g=this._blurMaterial;d!=="latitudinal"&&d!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const v=3,m=new Ve(this._lodPlanes[l],g),y=g.uniforms,M=this._sizeLods[r]-1,b=isFinite(c)?Math.PI/(2*M):2*Math.PI/(2*jr-1),T=c/b,S=isFinite(c)?1+Math.floor(v*T):jr;S>jr&&console.warn(`sigmaRadians, ${c}, is too large and will clip, as it requested ${S} samples when the maximum is set to ${jr}`);const x=[];let z=0;for(let D=0;D<jr;++D){const K=D/T,R=Math.exp(-K*K/2);x.push(R),D===0?z+=R:D<S&&(z+=2*R)}for(let D=0;D<x.length;D++)x[D]=x[D]/z;y.envMap.value=e.texture,y.samples.value=S,y.weights.value=x,y.latitudinal.value=d==="latitudinal",h&&(y.poleAxis.value=h);const{_lodMax:C}=this;y.dTheta.value=b,y.mipInt.value=C-r;const N=this._sizeLods[l],I=3*N*(l>C-lo?l-C+lo:0),G=4*(this._cubeSize-N);vc(i,I,G,3*N,2*N),p.setRenderTarget(i),p.render(m,jd)}}function g2(o){const e=[],i=[],r=[];let l=o;const c=o-lo+1+F_.length;for(let d=0;d<c;d++){const h=Math.pow(2,l);i.push(h);let p=1/h;d>o-lo?p=F_[d-o+lo-1]:d===0&&(p=0),r.push(p);const g=1/(h-2),v=-g,m=1+g,y=[v,v,m,v,m,m,v,v,m,m,v,m],M=6,b=6,T=3,S=2,x=1,z=new Float32Array(T*b*M),C=new Float32Array(S*b*M),N=new Float32Array(x*b*M);for(let G=0;G<M;G++){const D=G%3*2/3-1,K=G>2?0:-1,R=[D,K,0,D+2/3,K,0,D+2/3,K+1,0,D,K,0,D+2/3,K+1,0,D,K+1,0];z.set(R,T*b*G),C.set(y,S*b*G);const U=[G,G,G,G,G,G];N.set(U,x*b*G)}const I=new wa;I.setAttribute("position",new Oi(z,T)),I.setAttribute("uv",new Oi(C,S)),I.setAttribute("faceIndex",new Oi(N,x)),e.push(I),l>lo&&l--}return{lodPlanes:e,sizeLods:i,sigmas:r}}function k_(o,e,i){const r=new Aa(o,e,i);return r.texture.mapping=Oc,r.texture.name="PMREM.cubeUv",r.scissorTest=!0,r}function vc(o,e,i,r,l){o.viewport.set(e,i,r,l),o.scissor.set(e,i,r,l)}function v2(o,e,i){const r=new Float32Array(jr),l=new Q(0,1,0);return new Ra({name:"SphericalGaussianBlur",defines:{n:jr,CUBEUV_TEXEL_WIDTH:1/e,CUBEUV_TEXEL_HEIGHT:1/i,CUBEUV_MAX_MIP:`${o}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:l}},vertexShader:yp(),fragmentShader:`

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
		`,blending:ba,depthTest:!1,depthWrite:!1})}function j_(){return new Ra({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:yp(),fragmentShader:`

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
		`,blending:ba,depthTest:!1,depthWrite:!1})}function X_(){return new Ra({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:yp(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:ba,depthTest:!1,depthWrite:!1})}function yp(){return`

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
	`}function _2(o){let e=new WeakMap,i=null;function r(h){if(h&&h.isTexture){const p=h.mapping,g=p===Cc||p===ip,v=p===fo||p===ho;if(g||v)if(h.isRenderTargetTexture&&h.needsPMREMUpdate===!0){h.needsPMREMUpdate=!1;let m=e.get(h);return i===null&&(i=new V_(o)),m=g?i.fromEquirectangular(h,m):i.fromCubemap(h,m),e.set(h,m),m.texture}else{if(e.has(h))return e.get(h).texture;{const m=h.image;if(g&&m&&m.height>0||v&&m&&l(m)){i===null&&(i=new V_(o));const y=g?i.fromEquirectangular(h):i.fromCubemap(h);return e.set(h,y),h.addEventListener("dispose",c),y.texture}else return null}}}return h}function l(h){let p=0;const g=6;for(let v=0;v<g;v++)h[v]!==void 0&&p++;return p===g}function c(h){const p=h.target;p.removeEventListener("dispose",c);const g=e.get(p);g!==void 0&&(e.delete(p),g.dispose())}function d(){e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:r,dispose:d}}function y2(o){const e={};function i(r){if(e[r]!==void 0)return e[r];let l;switch(r){case"WEBGL_depth_texture":l=o.getExtension("WEBGL_depth_texture")||o.getExtension("MOZ_WEBGL_depth_texture")||o.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":l=o.getExtension("EXT_texture_filter_anisotropic")||o.getExtension("MOZ_EXT_texture_filter_anisotropic")||o.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":l=o.getExtension("WEBGL_compressed_texture_s3tc")||o.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":l=o.getExtension("WEBGL_compressed_texture_pvrtc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:l=o.getExtension(r)}return e[r]=l,l}return{has:function(r){return i(r)!==null},init:function(r){r.isWebGL2?i("EXT_color_buffer_float"):(i("WEBGL_depth_texture"),i("OES_texture_float"),i("OES_texture_half_float"),i("OES_texture_half_float_linear"),i("OES_standard_derivatives"),i("OES_element_index_uint"),i("OES_vertex_array_object"),i("ANGLE_instanced_arrays")),i("OES_texture_float_linear"),i("EXT_color_buffer_half_float"),i("WEBGL_multisampled_render_to_texture")},get:function(r){const l=i(r);return l===null&&console.warn("THREE.WebGLRenderer: "+r+" extension not supported."),l}}}function x2(o,e,i,r){const l={},c=new WeakMap;function d(m){const y=m.target;y.index!==null&&e.remove(y.index);for(const b in y.attributes)e.remove(y.attributes[b]);for(const b in y.morphAttributes){const T=y.morphAttributes[b];for(let S=0,x=T.length;S<x;S++)e.remove(T[S])}y.removeEventListener("dispose",d),delete l[y.id];const M=c.get(y);M&&(e.remove(M),c.delete(y)),r.releaseStatesOfGeometry(y),y.isInstancedBufferGeometry===!0&&delete y._maxInstanceCount,i.memory.geometries--}function h(m,y){return l[y.id]===!0||(y.addEventListener("dispose",d),l[y.id]=!0,i.memory.geometries++),y}function p(m){const y=m.attributes;for(const b in y)e.update(y[b],o.ARRAY_BUFFER);const M=m.morphAttributes;for(const b in M){const T=M[b];for(let S=0,x=T.length;S<x;S++)e.update(T[S],o.ARRAY_BUFFER)}}function g(m){const y=[],M=m.index,b=m.attributes.position;let T=0;if(M!==null){const z=M.array;T=M.version;for(let C=0,N=z.length;C<N;C+=3){const I=z[C+0],G=z[C+1],D=z[C+2];y.push(I,G,G,D,D,I)}}else if(b!==void 0){const z=b.array;T=b.version;for(let C=0,N=z.length/3-1;C<N;C+=3){const I=C+0,G=C+1,D=C+2;y.push(I,G,G,D,D,I)}}else return;const S=new(rx(y)?px:dx)(y,1);S.version=T;const x=c.get(m);x&&e.remove(x),c.set(m,S)}function v(m){const y=c.get(m);if(y){const M=m.index;M!==null&&y.version<M.version&&g(m)}else g(m);return c.get(m)}return{get:h,update:p,getWireframeAttribute:v}}function S2(o,e,i,r){const l=r.isWebGL2;let c;function d(y){c=y}let h,p;function g(y){h=y.type,p=y.bytesPerElement}function v(y,M){o.drawElements(c,M,h,y*p),i.update(M,c,1)}function m(y,M,b){if(b===0)return;let T,S;if(l)T=o,S="drawElementsInstanced";else if(T=e.get("ANGLE_instanced_arrays"),S="drawElementsInstancedANGLE",T===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}T[S](c,M,h,y*p,b),i.update(M,c,b)}this.setMode=d,this.setIndex=g,this.render=v,this.renderInstances=m}function M2(o){const e={geometries:0,textures:0},i={frame:0,calls:0,triangles:0,points:0,lines:0};function r(c,d,h){switch(i.calls++,d){case o.TRIANGLES:i.triangles+=h*(c/3);break;case o.LINES:i.lines+=h*(c/2);break;case o.LINE_STRIP:i.lines+=h*(c-1);break;case o.LINE_LOOP:i.lines+=h*c;break;case o.POINTS:i.points+=h*c;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",d);break}}function l(){i.calls=0,i.triangles=0,i.points=0,i.lines=0}return{memory:e,render:i,programs:null,autoReset:!0,reset:l,update:r}}function E2(o,e){return o[0]-e[0]}function b2(o,e){return Math.abs(e[1])-Math.abs(o[1])}function T2(o,e,i){const r={},l=new Float32Array(8),c=new WeakMap,d=new Ze,h=[];for(let g=0;g<8;g++)h[g]=[g,0];function p(g,v,m){const y=g.morphTargetInfluences;if(e.isWebGL2===!0){const b=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=b!==void 0?b.length:0;let S=c.get(v);if(S===void 0||S.count!==T){let it=function(){et.dispose(),c.delete(v),v.removeEventListener("dispose",it)};var M=it;S!==void 0&&S.texture.dispose();const C=v.morphAttributes.position!==void 0,N=v.morphAttributes.normal!==void 0,I=v.morphAttributes.color!==void 0,G=v.morphAttributes.position||[],D=v.morphAttributes.normal||[],K=v.morphAttributes.color||[];let R=0;C===!0&&(R=1),N===!0&&(R=2),I===!0&&(R=3);let U=v.attributes.position.count*R,ct=1;U>e.maxTextureSize&&(ct=Math.ceil(U/e.maxTextureSize),U=e.maxTextureSize);const vt=new Float32Array(U*ct*4*T),et=new lx(vt,U,ct,T);et.type=Ma,et.needsUpdate=!0;const st=R*4;for(let Z=0;Z<T;Z++){const J=G[Z],tt=D[Z],pt=K[Z],ft=U*ct*4*Z;for(let at=0;at<J.count;at++){const F=at*st;C===!0&&(d.fromBufferAttribute(J,at),vt[ft+F+0]=d.x,vt[ft+F+1]=d.y,vt[ft+F+2]=d.z,vt[ft+F+3]=0),N===!0&&(d.fromBufferAttribute(tt,at),vt[ft+F+4]=d.x,vt[ft+F+5]=d.y,vt[ft+F+6]=d.z,vt[ft+F+7]=0),I===!0&&(d.fromBufferAttribute(pt,at),vt[ft+F+8]=d.x,vt[ft+F+9]=d.y,vt[ft+F+10]=d.z,vt[ft+F+11]=pt.itemSize===4?d.w:1)}}S={count:T,texture:et,size:new Yt(U,ct)},c.set(v,S),v.addEventListener("dispose",it)}let x=0;for(let C=0;C<y.length;C++)x+=y[C];const z=v.morphTargetsRelative?1:1-x;m.getUniforms().setValue(o,"morphTargetBaseInfluence",z),m.getUniforms().setValue(o,"morphTargetInfluences",y),m.getUniforms().setValue(o,"morphTargetsTexture",S.texture,i),m.getUniforms().setValue(o,"morphTargetsTextureSize",S.size)}else{const b=y===void 0?0:y.length;let T=r[v.id];if(T===void 0||T.length!==b){T=[];for(let N=0;N<b;N++)T[N]=[N,0];r[v.id]=T}for(let N=0;N<b;N++){const I=T[N];I[0]=N,I[1]=y[N]}T.sort(b2);for(let N=0;N<8;N++)N<b&&T[N][1]?(h[N][0]=T[N][0],h[N][1]=T[N][1]):(h[N][0]=Number.MAX_SAFE_INTEGER,h[N][1]=0);h.sort(E2);const S=v.morphAttributes.position,x=v.morphAttributes.normal;let z=0;for(let N=0;N<8;N++){const I=h[N],G=I[0],D=I[1];G!==Number.MAX_SAFE_INTEGER&&D?(S&&v.getAttribute("morphTarget"+N)!==S[G]&&v.setAttribute("morphTarget"+N,S[G]),x&&v.getAttribute("morphNormal"+N)!==x[G]&&v.setAttribute("morphNormal"+N,x[G]),l[N]=D,z+=D):(S&&v.hasAttribute("morphTarget"+N)===!0&&v.deleteAttribute("morphTarget"+N),x&&v.hasAttribute("morphNormal"+N)===!0&&v.deleteAttribute("morphNormal"+N),l[N]=0)}const C=v.morphTargetsRelative?1:1-z;m.getUniforms().setValue(o,"morphTargetBaseInfluence",C),m.getUniforms().setValue(o,"morphTargetInfluences",l)}}return{update:p}}function A2(o,e,i,r){let l=new WeakMap;function c(p){const g=r.render.frame,v=p.geometry,m=e.get(p,v);if(l.get(m)!==g&&(e.update(m),l.set(m,g)),p.isInstancedMesh&&(p.hasEventListener("dispose",h)===!1&&p.addEventListener("dispose",h),l.get(p)!==g&&(i.update(p.instanceMatrix,o.ARRAY_BUFFER),p.instanceColor!==null&&i.update(p.instanceColor,o.ARRAY_BUFFER),l.set(p,g))),p.isSkinnedMesh){const y=p.skeleton;l.get(y)!==g&&(y.update(),l.set(y,g))}return m}function d(){l=new WeakMap}function h(p){const g=p.target;g.removeEventListener("dispose",h),i.remove(g.instanceMatrix),g.instanceColor!==null&&i.remove(g.instanceColor)}return{update:c,dispose:d}}const Sx=new On,Mx=new lx,Ex=new dT,bx=new _x,W_=[],q_=[],Y_=new Float32Array(16),Z_=new Float32Array(9),K_=new Float32Array(4);function _o(o,e,i){const r=o[0];if(r<=0||r>0)return o;const l=e*i;let c=W_[l];if(c===void 0&&(c=new Float32Array(l),W_[l]=c),e!==0){r.toArray(c,0);for(let d=1,h=0;d!==e;++d)h+=i,o[d].toArray(c,h)}return c}function gn(o,e){if(o.length!==e.length)return!1;for(let i=0,r=o.length;i<r;i++)if(o[i]!==e[i])return!1;return!0}function vn(o,e){for(let i=0,r=e.length;i<r;i++)o[i]=e[i]}function Ic(o,e){let i=q_[e];i===void 0&&(i=new Int32Array(e),q_[e]=i);for(let r=0;r!==e;++r)i[r]=o.allocateTextureUnit();return i}function R2(o,e){const i=this.cache;i[0]!==e&&(o.uniform1f(this.addr,e),i[0]=e)}function w2(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2f(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(gn(i,e))return;o.uniform2fv(this.addr,e),vn(i,e)}}function C2(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3f(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else if(e.r!==void 0)(i[0]!==e.r||i[1]!==e.g||i[2]!==e.b)&&(o.uniform3f(this.addr,e.r,e.g,e.b),i[0]=e.r,i[1]=e.g,i[2]=e.b);else{if(gn(i,e))return;o.uniform3fv(this.addr,e),vn(i,e)}}function D2(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4f(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(gn(i,e))return;o.uniform4fv(this.addr,e),vn(i,e)}}function L2(o,e){const i=this.cache,r=e.elements;if(r===void 0){if(gn(i,e))return;o.uniformMatrix2fv(this.addr,!1,e),vn(i,e)}else{if(gn(i,r))return;K_.set(r),o.uniformMatrix2fv(this.addr,!1,K_),vn(i,r)}}function U2(o,e){const i=this.cache,r=e.elements;if(r===void 0){if(gn(i,e))return;o.uniformMatrix3fv(this.addr,!1,e),vn(i,e)}else{if(gn(i,r))return;Z_.set(r),o.uniformMatrix3fv(this.addr,!1,Z_),vn(i,r)}}function N2(o,e){const i=this.cache,r=e.elements;if(r===void 0){if(gn(i,e))return;o.uniformMatrix4fv(this.addr,!1,e),vn(i,e)}else{if(gn(i,r))return;Y_.set(r),o.uniformMatrix4fv(this.addr,!1,Y_),vn(i,r)}}function O2(o,e){const i=this.cache;i[0]!==e&&(o.uniform1i(this.addr,e),i[0]=e)}function P2(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2i(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(gn(i,e))return;o.uniform2iv(this.addr,e),vn(i,e)}}function z2(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3i(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(gn(i,e))return;o.uniform3iv(this.addr,e),vn(i,e)}}function I2(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4i(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(gn(i,e))return;o.uniform4iv(this.addr,e),vn(i,e)}}function B2(o,e){const i=this.cache;i[0]!==e&&(o.uniform1ui(this.addr,e),i[0]=e)}function F2(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y)&&(o.uniform2ui(this.addr,e.x,e.y),i[0]=e.x,i[1]=e.y);else{if(gn(i,e))return;o.uniform2uiv(this.addr,e),vn(i,e)}}function H2(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z)&&(o.uniform3ui(this.addr,e.x,e.y,e.z),i[0]=e.x,i[1]=e.y,i[2]=e.z);else{if(gn(i,e))return;o.uniform3uiv(this.addr,e),vn(i,e)}}function G2(o,e){const i=this.cache;if(e.x!==void 0)(i[0]!==e.x||i[1]!==e.y||i[2]!==e.z||i[3]!==e.w)&&(o.uniform4ui(this.addr,e.x,e.y,e.z,e.w),i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=e.w);else{if(gn(i,e))return;o.uniform4uiv(this.addr,e),vn(i,e)}}function V2(o,e,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(o.uniform1i(this.addr,l),r[0]=l),i.setTexture2D(e||Sx,l)}function k2(o,e,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(o.uniform1i(this.addr,l),r[0]=l),i.setTexture3D(e||Ex,l)}function j2(o,e,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(o.uniform1i(this.addr,l),r[0]=l),i.setTextureCube(e||bx,l)}function X2(o,e,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(o.uniform1i(this.addr,l),r[0]=l),i.setTexture2DArray(e||Mx,l)}function W2(o){switch(o){case 5126:return R2;case 35664:return w2;case 35665:return C2;case 35666:return D2;case 35674:return L2;case 35675:return U2;case 35676:return N2;case 5124:case 35670:return O2;case 35667:case 35671:return P2;case 35668:case 35672:return z2;case 35669:case 35673:return I2;case 5125:return B2;case 36294:return F2;case 36295:return H2;case 36296:return G2;case 35678:case 36198:case 36298:case 36306:case 35682:return V2;case 35679:case 36299:case 36307:return k2;case 35680:case 36300:case 36308:case 36293:return j2;case 36289:case 36303:case 36311:case 36292:return X2}}function q2(o,e){o.uniform1fv(this.addr,e)}function Y2(o,e){const i=_o(e,this.size,2);o.uniform2fv(this.addr,i)}function Z2(o,e){const i=_o(e,this.size,3);o.uniform3fv(this.addr,i)}function K2(o,e){const i=_o(e,this.size,4);o.uniform4fv(this.addr,i)}function Q2(o,e){const i=_o(e,this.size,4);o.uniformMatrix2fv(this.addr,!1,i)}function J2(o,e){const i=_o(e,this.size,9);o.uniformMatrix3fv(this.addr,!1,i)}function $2(o,e){const i=_o(e,this.size,16);o.uniformMatrix4fv(this.addr,!1,i)}function tR(o,e){o.uniform1iv(this.addr,e)}function eR(o,e){o.uniform2iv(this.addr,e)}function nR(o,e){o.uniform3iv(this.addr,e)}function iR(o,e){o.uniform4iv(this.addr,e)}function aR(o,e){o.uniform1uiv(this.addr,e)}function rR(o,e){o.uniform2uiv(this.addr,e)}function sR(o,e){o.uniform3uiv(this.addr,e)}function oR(o,e){o.uniform4uiv(this.addr,e)}function lR(o,e,i){const r=this.cache,l=e.length,c=Ic(i,l);gn(r,c)||(o.uniform1iv(this.addr,c),vn(r,c));for(let d=0;d!==l;++d)i.setTexture2D(e[d]||Sx,c[d])}function uR(o,e,i){const r=this.cache,l=e.length,c=Ic(i,l);gn(r,c)||(o.uniform1iv(this.addr,c),vn(r,c));for(let d=0;d!==l;++d)i.setTexture3D(e[d]||Ex,c[d])}function cR(o,e,i){const r=this.cache,l=e.length,c=Ic(i,l);gn(r,c)||(o.uniform1iv(this.addr,c),vn(r,c));for(let d=0;d!==l;++d)i.setTextureCube(e[d]||bx,c[d])}function fR(o,e,i){const r=this.cache,l=e.length,c=Ic(i,l);gn(r,c)||(o.uniform1iv(this.addr,c),vn(r,c));for(let d=0;d!==l;++d)i.setTexture2DArray(e[d]||Mx,c[d])}function hR(o){switch(o){case 5126:return q2;case 35664:return Y2;case 35665:return Z2;case 35666:return K2;case 35674:return Q2;case 35675:return J2;case 35676:return $2;case 5124:case 35670:return tR;case 35667:case 35671:return eR;case 35668:case 35672:return nR;case 35669:case 35673:return iR;case 5125:return aR;case 36294:return rR;case 36295:return sR;case 36296:return oR;case 35678:case 36198:case 36298:case 36306:case 35682:return lR;case 35679:case 36299:case 36307:return uR;case 35680:case 36300:case 36308:case 36293:return cR;case 36289:case 36303:case 36311:case 36292:return fR}}class dR{constructor(e,i,r){this.id=e,this.addr=r,this.cache=[],this.setValue=W2(i.type)}}class pR{constructor(e,i,r){this.id=e,this.addr=r,this.cache=[],this.size=i.size,this.setValue=hR(i.type)}}class mR{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,i,r){const l=this.seq;for(let c=0,d=l.length;c!==d;++c){const h=l[c];h.setValue(e,i[h.id],r)}}}const Wd=/(\w+)(\])?(\[|\.)?/g;function Q_(o,e){o.seq.push(e),o.map[e.id]=e}function gR(o,e,i){const r=o.name,l=r.length;for(Wd.lastIndex=0;;){const c=Wd.exec(r),d=Wd.lastIndex;let h=c[1];const p=c[2]==="]",g=c[3];if(p&&(h=h|0),g===void 0||g==="["&&d+2===l){Q_(i,g===void 0?new dR(h,o,e):new pR(h,o,e));break}else{let m=i.map[h];m===void 0&&(m=new mR(h),Q_(i,m)),i=m}}}class Ac{constructor(e,i){this.seq=[],this.map={};const r=e.getProgramParameter(i,e.ACTIVE_UNIFORMS);for(let l=0;l<r;++l){const c=e.getActiveUniform(i,l),d=e.getUniformLocation(i,c.name);gR(c,d,this)}}setValue(e,i,r,l){const c=this.map[i];c!==void 0&&c.setValue(e,r,l)}setOptional(e,i,r){const l=i[r];l!==void 0&&this.setValue(e,r,l)}static upload(e,i,r,l){for(let c=0,d=i.length;c!==d;++c){const h=i[c],p=r[h.id];p.needsUpdate!==!1&&h.setValue(e,p.value,l)}}static seqWithValue(e,i){const r=[];for(let l=0,c=e.length;l!==c;++l){const d=e[l];d.id in i&&r.push(d)}return r}}function J_(o,e,i){const r=o.createShader(e);return o.shaderSource(r,i),o.compileShader(r),r}let vR=0;function _R(o,e){const i=o.split(`
`),r=[],l=Math.max(e-6,0),c=Math.min(e+6,i.length);for(let d=l;d<c;d++){const h=d+1;r.push(`${h===e?">":" "} ${h}: ${i[d]}`)}return r.join(`
`)}function yR(o){switch(o){case Ki:return["Linear","( value )"];case Ye:return["sRGB","( value )"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",o),["Linear","( value )"]}}function $_(o,e,i){const r=o.getShaderParameter(e,o.COMPILE_STATUS),l=o.getShaderInfoLog(e).trim();if(r&&l==="")return"";const c=/ERROR: 0:(\d+)/.exec(l);if(c){const d=parseInt(c[1]);return i.toUpperCase()+`

`+l+`

`+_R(o.getShaderSource(e),d)}else return l}function xR(o,e){const i=yR(e);return"vec4 "+o+"( vec4 value ) { return LinearTo"+i[0]+i[1]+"; }"}function SR(o,e){let i;switch(e){case wb:i="Linear";break;case Cb:i="Reinhard";break;case Db:i="OptimizedCineon";break;case Lb:i="ACESFilmic";break;case Ub:i="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),i="Linear"}return"vec3 "+o+"( vec3 color ) { return "+i+"ToneMapping( color ); }"}function MR(o){return[o.extensionDerivatives||o.envMapCubeUVHeight||o.bumpMap||o.normalMapTangentSpace||o.clearcoatNormalMap||o.flatShading||o.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(o.extensionFragDepth||o.logarithmicDepthBuffer)&&o.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",o.extensionDrawBuffers&&o.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(o.extensionShaderTextureLOD||o.envMap||o.transmission)&&o.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Sl).join(`
`)}function ER(o){const e=[];for(const i in o){const r=o[i];r!==!1&&e.push("#define "+i+" "+r)}return e.join(`
`)}function bR(o,e){const i={},r=o.getProgramParameter(e,o.ACTIVE_ATTRIBUTES);for(let l=0;l<r;l++){const c=o.getActiveAttrib(e,l),d=c.name;let h=1;c.type===o.FLOAT_MAT2&&(h=2),c.type===o.FLOAT_MAT3&&(h=3),c.type===o.FLOAT_MAT4&&(h=4),i[d]={type:c.type,location:o.getAttribLocation(e,d),locationSize:h}}return i}function Sl(o){return o!==""}function ty(o,e){const i=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return o.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,i).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function ey(o,e){return o.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}const TR=/^[ \t]*#include +<([\w\d./]+)>/gm;function cp(o){return o.replace(TR,RR)}const AR=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function RR(o,e){let i=fe[e];if(i===void 0){const r=AR.get(e);if(r!==void 0)i=fe[r],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,r);else throw new Error("Can not resolve #include <"+e+">")}return cp(i)}const wR=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ny(o){return o.replace(wR,CR)}function CR(o,e,i,r){let l="";for(let c=parseInt(e);c<parseInt(i);c++)l+=r.replace(/\[\s*i\s*\]/g,"[ "+c+" ]").replace(/UNROLLED_LOOP_INDEX/g,c);return l}function iy(o){let e="precision "+o.precision+` float;
precision `+o.precision+" int;";return o.precision==="highp"?e+=`
#define HIGH_PRECISION`:o.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:o.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function DR(o){let e="SHADOWMAP_TYPE_BASIC";return o.shadowMapType===Wy?e="SHADOWMAP_TYPE_PCF":o.shadowMapType===sb?e="SHADOWMAP_TYPE_PCF_SOFT":o.shadowMapType===xa&&(e="SHADOWMAP_TYPE_VSM"),e}function LR(o){let e="ENVMAP_TYPE_CUBE";if(o.envMap)switch(o.envMapMode){case fo:case ho:e="ENVMAP_TYPE_CUBE";break;case Oc:e="ENVMAP_TYPE_CUBE_UV";break}return e}function UR(o){let e="ENVMAP_MODE_REFLECTION";if(o.envMap)switch(o.envMapMode){case ho:e="ENVMAP_MODE_REFRACTION";break}return e}function NR(o){let e="ENVMAP_BLENDING_NONE";if(o.envMap)switch(o.combine){case Zy:e="ENVMAP_BLENDING_MULTIPLY";break;case Ab:e="ENVMAP_BLENDING_MIX";break;case Rb:e="ENVMAP_BLENDING_ADD";break}return e}function OR(o){const e=o.envMapCubeUVHeight;if(e===null)return null;const i=Math.log2(e)-2,r=1/e;return{texelWidth:1/(3*Math.max(Math.pow(2,i),112)),texelHeight:r,maxMip:i}}function PR(o,e,i,r){const l=o.getContext(),c=i.defines;let d=i.vertexShader,h=i.fragmentShader;const p=DR(i),g=LR(i),v=UR(i),m=NR(i),y=OR(i),M=i.isWebGL2?"":MR(i),b=ER(c),T=l.createProgram();let S,x,z=i.glslVersion?"#version "+i.glslVersion+`
`:"";i.isRawShaderMaterial?(S=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,b].filter(Sl).join(`
`),S.length>0&&(S+=`
`),x=[M,"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,b].filter(Sl).join(`
`),x.length>0&&(x+=`
`)):(S=[iy(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,b,i.instancing?"#define USE_INSTANCING":"",i.instancingColor?"#define USE_INSTANCING_COLOR":"",i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+v:"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.displacementMap?"#define USE_DISPLACEMENTMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.mapUv?"#define MAP_UV "+i.mapUv:"",i.alphaMapUv?"#define ALPHAMAP_UV "+i.alphaMapUv:"",i.lightMapUv?"#define LIGHTMAP_UV "+i.lightMapUv:"",i.aoMapUv?"#define AOMAP_UV "+i.aoMapUv:"",i.emissiveMapUv?"#define EMISSIVEMAP_UV "+i.emissiveMapUv:"",i.bumpMapUv?"#define BUMPMAP_UV "+i.bumpMapUv:"",i.normalMapUv?"#define NORMALMAP_UV "+i.normalMapUv:"",i.displacementMapUv?"#define DISPLACEMENTMAP_UV "+i.displacementMapUv:"",i.metalnessMapUv?"#define METALNESSMAP_UV "+i.metalnessMapUv:"",i.roughnessMapUv?"#define ROUGHNESSMAP_UV "+i.roughnessMapUv:"",i.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+i.anisotropyMapUv:"",i.clearcoatMapUv?"#define CLEARCOATMAP_UV "+i.clearcoatMapUv:"",i.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+i.clearcoatNormalMapUv:"",i.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+i.clearcoatRoughnessMapUv:"",i.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+i.iridescenceMapUv:"",i.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+i.iridescenceThicknessMapUv:"",i.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+i.sheenColorMapUv:"",i.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+i.sheenRoughnessMapUv:"",i.specularMapUv?"#define SPECULARMAP_UV "+i.specularMapUv:"",i.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+i.specularColorMapUv:"",i.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+i.specularIntensityMapUv:"",i.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+i.transmissionMapUv:"",i.thicknessMapUv?"#define THICKNESSMAP_UV "+i.thicknessMapUv:"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.flatShading?"#define FLAT_SHADED":"",i.skinning?"#define USE_SKINNING":"",i.morphTargets?"#define USE_MORPHTARGETS":"",i.morphNormals&&i.flatShading===!1?"#define USE_MORPHNORMALS":"",i.morphColors&&i.isWebGL2?"#define USE_MORPHCOLORS":"",i.morphTargetsCount>0&&i.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",i.morphTargetsCount>0&&i.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+i.morphTextureStride:"",i.morphTargetsCount>0&&i.isWebGL2?"#define MORPHTARGETS_COUNT "+i.morphTargetsCount:"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+p:"",i.sizeAttenuation?"#define USE_SIZEATTENUATION":"",i.useLegacyLights?"#define LEGACY_LIGHTS":"",i.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",i.logarithmicDepthBuffer&&i.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Sl).join(`
`),x=[M,iy(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,b,i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.matcap?"#define USE_MATCAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+g:"",i.envMap?"#define "+v:"",i.envMap?"#define "+m:"",y?"#define CUBEUV_TEXEL_WIDTH "+y.texelWidth:"",y?"#define CUBEUV_TEXEL_HEIGHT "+y.texelHeight:"",y?"#define CUBEUV_MAX_MIP "+y.maxMip+".0":"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoat?"#define USE_CLEARCOAT":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.iridescence?"#define USE_IRIDESCENCE":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaTest?"#define USE_ALPHATEST":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.sheen?"#define USE_SHEEN":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors||i.instancingColor?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.gradientMap?"#define USE_GRADIENTMAP":"",i.flatShading?"#define FLAT_SHADED":"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+p:"",i.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",i.useLegacyLights?"#define LEGACY_LIGHTS":"",i.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",i.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",i.logarithmicDepthBuffer&&i.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",i.toneMapping!==ur?"#define TONE_MAPPING":"",i.toneMapping!==ur?fe.tonemapping_pars_fragment:"",i.toneMapping!==ur?SR("toneMapping",i.toneMapping):"",i.dithering?"#define DITHERING":"",i.opaque?"#define OPAQUE":"",fe.colorspace_pars_fragment,xR("linearToOutputTexel",i.outputColorSpace),i.useDepthPacking?"#define DEPTH_PACKING "+i.depthPacking:"",`
`].filter(Sl).join(`
`)),d=cp(d),d=ty(d,i),d=ey(d,i),h=cp(h),h=ty(h,i),h=ey(h,i),d=ny(d),h=ny(h),i.isWebGL2&&i.isRawShaderMaterial!==!0&&(z=`#version 300 es
`,S=["precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,x=["#define varying in",i.glslVersion===E_?"":"layout(location = 0) out highp vec4 pc_fragColor;",i.glslVersion===E_?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);const C=z+S+d,N=z+x+h,I=J_(l,l.VERTEX_SHADER,C),G=J_(l,l.FRAGMENT_SHADER,N);if(l.attachShader(T,I),l.attachShader(T,G),i.index0AttributeName!==void 0?l.bindAttribLocation(T,0,i.index0AttributeName):i.morphTargets===!0&&l.bindAttribLocation(T,0,"position"),l.linkProgram(T),o.debug.checkShaderErrors){const R=l.getProgramInfoLog(T).trim(),U=l.getShaderInfoLog(I).trim(),ct=l.getShaderInfoLog(G).trim();let vt=!0,et=!0;if(l.getProgramParameter(T,l.LINK_STATUS)===!1)if(vt=!1,typeof o.debug.onShaderError=="function")o.debug.onShaderError(l,T,I,G);else{const st=$_(l,I,"vertex"),it=$_(l,G,"fragment");console.error("THREE.WebGLProgram: Shader Error "+l.getError()+" - VALIDATE_STATUS "+l.getProgramParameter(T,l.VALIDATE_STATUS)+`

Program Info Log: `+R+`
`+st+`
`+it)}else R!==""?console.warn("THREE.WebGLProgram: Program Info Log:",R):(U===""||ct==="")&&(et=!1);et&&(this.diagnostics={runnable:vt,programLog:R,vertexShader:{log:U,prefix:S},fragmentShader:{log:ct,prefix:x}})}l.deleteShader(I),l.deleteShader(G);let D;this.getUniforms=function(){return D===void 0&&(D=new Ac(l,T)),D};let K;return this.getAttributes=function(){return K===void 0&&(K=bR(l,T)),K},this.destroy=function(){r.releaseStatesOfProgram(this),l.deleteProgram(T),this.program=void 0},this.type=i.shaderType,this.name=i.shaderName,this.id=vR++,this.cacheKey=e,this.usedTimes=1,this.program=T,this.vertexShader=I,this.fragmentShader=G,this}let zR=0;class IR{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){const i=e.vertexShader,r=e.fragmentShader,l=this._getShaderStage(i),c=this._getShaderStage(r),d=this._getShaderCacheForMaterial(e);return d.has(l)===!1&&(d.add(l),l.usedTimes++),d.has(c)===!1&&(d.add(c),c.usedTimes++),this}remove(e){const i=this.materialCache.get(e);for(const r of i)r.usedTimes--,r.usedTimes===0&&this.shaderCache.delete(r.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){const i=this.materialCache;let r=i.get(e);return r===void 0&&(r=new Set,i.set(e,r)),r}_getShaderStage(e){const i=this.shaderCache;let r=i.get(e);return r===void 0&&(r=new BR(e),i.set(e,r)),r}}class BR{constructor(e){this.id=zR++,this.code=e,this.usedTimes=0}}function FR(o,e,i,r,l,c,d){const h=new cx,p=new IR,g=[],v=l.isWebGL2,m=l.logarithmicDepthBuffer,y=l.vertexTextures;let M=l.precision;const b={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function T(R){return R===0?"uv":`uv${R}`}function S(R,U,ct,vt,et){const st=vt.fog,it=et.geometry,Z=R.isMeshStandardMaterial?vt.environment:null,J=(R.isMeshStandardMaterial?i:e).get(R.envMap||Z),tt=J&&J.mapping===Oc?J.image.height:null,pt=b[R.type];R.precision!==null&&(M=l.getMaxPrecision(R.precision),M!==R.precision&&console.warn("THREE.WebGLProgram.getParameters:",R.precision,"not supported, using",M,"instead."));const ft=it.morphAttributes.position||it.morphAttributes.normal||it.morphAttributes.color,at=ft!==void 0?ft.length:0;let F=0;it.morphAttributes.position!==void 0&&(F=1),it.morphAttributes.normal!==void 0&&(F=2),it.morphAttributes.color!==void 0&&(F=3);let Et,w,X,St;if(pt){const Ae=Yi[pt];Et=Ae.vertexShader,w=Ae.fragmentShader}else Et=R.vertexShader,w=R.fragmentShader,p.update(R),X=p.getVertexShaderID(R),St=p.getFragmentShaderID(R);const xt=o.getRenderTarget(),Lt=et.isInstancedMesh===!0,Gt=!!R.map,$t=!!R.matcap,bt=!!J,V=!!R.aoMap,Tt=!!R.lightMap,zt=!!R.bumpMap,Kt=!!R.normalMap,qt=!!R.displacementMap,se=!!R.emissiveMap,kt=!!R.metalnessMap,Qt=!!R.roughnessMap,he=R.anisotropy>0,Oe=R.clearcoat>0,Ke=R.iridescence>0,O=R.sheen>0,A=R.transmission>0,ut=he&&!!R.anisotropyMap,wt=Oe&&!!R.clearcoatMap,At=Oe&&!!R.clearcoatNormalMap,Ct=Oe&&!!R.clearcoatRoughnessMap,jt=Ke&&!!R.iridescenceMap,Dt=Ke&&!!R.iridescenceThicknessMap,ht=O&&!!R.sheenColorMap,B=O&&!!R.sheenRoughnessMap,Mt=!!R.specularMap,Bt=!!R.specularColorMap,Nt=!!R.specularIntensityMap,It=A&&!!R.transmissionMap,ae=A&&!!R.thicknessMap,ve=!!R.gradientMap,k=!!R.alphaMap,Ft=R.alphaTest>0,dt=!!R.alphaHash,Rt=!!R.extensions,Ut=!!it.attributes.uv1,de=!!it.attributes.uv2,Ee=!!it.attributes.uv3;let Pe=ur;return R.toneMapped&&(xt===null||xt.isXRRenderTarget===!0)&&(Pe=o.toneMapping),{isWebGL2:v,shaderID:pt,shaderType:R.type,shaderName:R.name,vertexShader:Et,fragmentShader:w,defines:R.defines,customVertexShaderID:X,customFragmentShaderID:St,isRawShaderMaterial:R.isRawShaderMaterial===!0,glslVersion:R.glslVersion,precision:M,instancing:Lt,instancingColor:Lt&&et.instanceColor!==null,supportsVertexTextures:y,outputColorSpace:xt===null?o.outputColorSpace:xt.isXRRenderTarget===!0?xt.texture.colorSpace:Ki,map:Gt,matcap:$t,envMap:bt,envMapMode:bt&&J.mapping,envMapCubeUVHeight:tt,aoMap:V,lightMap:Tt,bumpMap:zt,normalMap:Kt,displacementMap:y&&qt,emissiveMap:se,normalMapObjectSpace:Kt&&R.normalMapType===Xb,normalMapTangentSpace:Kt&&R.normalMapType===ax,metalnessMap:kt,roughnessMap:Qt,anisotropy:he,anisotropyMap:ut,clearcoat:Oe,clearcoatMap:wt,clearcoatNormalMap:At,clearcoatRoughnessMap:Ct,iridescence:Ke,iridescenceMap:jt,iridescenceThicknessMap:Dt,sheen:O,sheenColorMap:ht,sheenRoughnessMap:B,specularMap:Mt,specularColorMap:Bt,specularIntensityMap:Nt,transmission:A,transmissionMap:It,thicknessMap:ae,gradientMap:ve,opaque:R.transparent===!1&&R.blending===uo,alphaMap:k,alphaTest:Ft,alphaHash:dt,combine:R.combine,mapUv:Gt&&T(R.map.channel),aoMapUv:V&&T(R.aoMap.channel),lightMapUv:Tt&&T(R.lightMap.channel),bumpMapUv:zt&&T(R.bumpMap.channel),normalMapUv:Kt&&T(R.normalMap.channel),displacementMapUv:qt&&T(R.displacementMap.channel),emissiveMapUv:se&&T(R.emissiveMap.channel),metalnessMapUv:kt&&T(R.metalnessMap.channel),roughnessMapUv:Qt&&T(R.roughnessMap.channel),anisotropyMapUv:ut&&T(R.anisotropyMap.channel),clearcoatMapUv:wt&&T(R.clearcoatMap.channel),clearcoatNormalMapUv:At&&T(R.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ct&&T(R.clearcoatRoughnessMap.channel),iridescenceMapUv:jt&&T(R.iridescenceMap.channel),iridescenceThicknessMapUv:Dt&&T(R.iridescenceThicknessMap.channel),sheenColorMapUv:ht&&T(R.sheenColorMap.channel),sheenRoughnessMapUv:B&&T(R.sheenRoughnessMap.channel),specularMapUv:Mt&&T(R.specularMap.channel),specularColorMapUv:Bt&&T(R.specularColorMap.channel),specularIntensityMapUv:Nt&&T(R.specularIntensityMap.channel),transmissionMapUv:It&&T(R.transmissionMap.channel),thicknessMapUv:ae&&T(R.thicknessMap.channel),alphaMapUv:k&&T(R.alphaMap.channel),vertexTangents:!!it.attributes.tangent&&(Kt||he),vertexColors:R.vertexColors,vertexAlphas:R.vertexColors===!0&&!!it.attributes.color&&it.attributes.color.itemSize===4,vertexUv1s:Ut,vertexUv2s:de,vertexUv3s:Ee,pointsUvs:et.isPoints===!0&&!!it.attributes.uv&&(Gt||k),fog:!!st,useFog:R.fog===!0,fogExp2:st&&st.isFogExp2,flatShading:R.flatShading===!0,sizeAttenuation:R.sizeAttenuation===!0,logarithmicDepthBuffer:m,skinning:et.isSkinnedMesh===!0,morphTargets:it.morphAttributes.position!==void 0,morphNormals:it.morphAttributes.normal!==void 0,morphColors:it.morphAttributes.color!==void 0,morphTargetsCount:at,morphTextureStride:F,numDirLights:U.directional.length,numPointLights:U.point.length,numSpotLights:U.spot.length,numSpotLightMaps:U.spotLightMap.length,numRectAreaLights:U.rectArea.length,numHemiLights:U.hemi.length,numDirLightShadows:U.directionalShadowMap.length,numPointLightShadows:U.pointShadowMap.length,numSpotLightShadows:U.spotShadowMap.length,numSpotLightShadowsWithMaps:U.numSpotLightShadowsWithMaps,numClippingPlanes:d.numPlanes,numClipIntersection:d.numIntersection,dithering:R.dithering,shadowMapEnabled:o.shadowMap.enabled&&ct.length>0,shadowMapType:o.shadowMap.type,toneMapping:Pe,useLegacyLights:o._useLegacyLights,decodeVideoTexture:Gt&&R.map.isVideoTexture===!0&&R.map.colorSpace===Ye,premultipliedAlpha:R.premultipliedAlpha,doubleSided:R.side===Mi,flipSided:R.side===Kn,useDepthPacking:R.depthPacking>=0,depthPacking:R.depthPacking||0,index0AttributeName:R.index0AttributeName,extensionDerivatives:Rt&&R.extensions.derivatives===!0,extensionFragDepth:Rt&&R.extensions.fragDepth===!0,extensionDrawBuffers:Rt&&R.extensions.drawBuffers===!0,extensionShaderTextureLOD:Rt&&R.extensions.shaderTextureLOD===!0,rendererExtensionFragDepth:v||r.has("EXT_frag_depth"),rendererExtensionDrawBuffers:v||r.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:v||r.has("EXT_shader_texture_lod"),customProgramCacheKey:R.customProgramCacheKey()}}function x(R){const U=[];if(R.shaderID?U.push(R.shaderID):(U.push(R.customVertexShaderID),U.push(R.customFragmentShaderID)),R.defines!==void 0)for(const ct in R.defines)U.push(ct),U.push(R.defines[ct]);return R.isRawShaderMaterial===!1&&(z(U,R),C(U,R),U.push(o.outputColorSpace)),U.push(R.customProgramCacheKey),U.join()}function z(R,U){R.push(U.precision),R.push(U.outputColorSpace),R.push(U.envMapMode),R.push(U.envMapCubeUVHeight),R.push(U.mapUv),R.push(U.alphaMapUv),R.push(U.lightMapUv),R.push(U.aoMapUv),R.push(U.bumpMapUv),R.push(U.normalMapUv),R.push(U.displacementMapUv),R.push(U.emissiveMapUv),R.push(U.metalnessMapUv),R.push(U.roughnessMapUv),R.push(U.anisotropyMapUv),R.push(U.clearcoatMapUv),R.push(U.clearcoatNormalMapUv),R.push(U.clearcoatRoughnessMapUv),R.push(U.iridescenceMapUv),R.push(U.iridescenceThicknessMapUv),R.push(U.sheenColorMapUv),R.push(U.sheenRoughnessMapUv),R.push(U.specularMapUv),R.push(U.specularColorMapUv),R.push(U.specularIntensityMapUv),R.push(U.transmissionMapUv),R.push(U.thicknessMapUv),R.push(U.combine),R.push(U.fogExp2),R.push(U.sizeAttenuation),R.push(U.morphTargetsCount),R.push(U.morphAttributeCount),R.push(U.numDirLights),R.push(U.numPointLights),R.push(U.numSpotLights),R.push(U.numSpotLightMaps),R.push(U.numHemiLights),R.push(U.numRectAreaLights),R.push(U.numDirLightShadows),R.push(U.numPointLightShadows),R.push(U.numSpotLightShadows),R.push(U.numSpotLightShadowsWithMaps),R.push(U.shadowMapType),R.push(U.toneMapping),R.push(U.numClippingPlanes),R.push(U.numClipIntersection),R.push(U.depthPacking)}function C(R,U){h.disableAll(),U.isWebGL2&&h.enable(0),U.supportsVertexTextures&&h.enable(1),U.instancing&&h.enable(2),U.instancingColor&&h.enable(3),U.matcap&&h.enable(4),U.envMap&&h.enable(5),U.normalMapObjectSpace&&h.enable(6),U.normalMapTangentSpace&&h.enable(7),U.clearcoat&&h.enable(8),U.iridescence&&h.enable(9),U.alphaTest&&h.enable(10),U.vertexColors&&h.enable(11),U.vertexAlphas&&h.enable(12),U.vertexUv1s&&h.enable(13),U.vertexUv2s&&h.enable(14),U.vertexUv3s&&h.enable(15),U.vertexTangents&&h.enable(16),U.anisotropy&&h.enable(17),R.push(h.mask),h.disableAll(),U.fog&&h.enable(0),U.useFog&&h.enable(1),U.flatShading&&h.enable(2),U.logarithmicDepthBuffer&&h.enable(3),U.skinning&&h.enable(4),U.morphTargets&&h.enable(5),U.morphNormals&&h.enable(6),U.morphColors&&h.enable(7),U.premultipliedAlpha&&h.enable(8),U.shadowMapEnabled&&h.enable(9),U.useLegacyLights&&h.enable(10),U.doubleSided&&h.enable(11),U.flipSided&&h.enable(12),U.useDepthPacking&&h.enable(13),U.dithering&&h.enable(14),U.transmission&&h.enable(15),U.sheen&&h.enable(16),U.opaque&&h.enable(17),U.pointsUvs&&h.enable(18),U.decodeVideoTexture&&h.enable(19),R.push(h.mask)}function N(R){const U=b[R.type];let ct;if(U){const vt=Yi[U];ct=gx.clone(vt.uniforms)}else ct=R.uniforms;return ct}function I(R,U){let ct;for(let vt=0,et=g.length;vt<et;vt++){const st=g[vt];if(st.cacheKey===U){ct=st,++ct.usedTimes;break}}return ct===void 0&&(ct=new PR(o,U,R,c),g.push(ct)),ct}function G(R){if(--R.usedTimes===0){const U=g.indexOf(R);g[U]=g[g.length-1],g.pop(),R.destroy()}}function D(R){p.remove(R)}function K(){p.dispose()}return{getParameters:S,getProgramCacheKey:x,getUniforms:N,acquireProgram:I,releaseProgram:G,releaseShaderCache:D,programs:g,dispose:K}}function HR(){let o=new WeakMap;function e(c){let d=o.get(c);return d===void 0&&(d={},o.set(c,d)),d}function i(c){o.delete(c)}function r(c,d,h){o.get(c)[d]=h}function l(){o=new WeakMap}return{get:e,remove:i,update:r,dispose:l}}function GR(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.material.id!==e.material.id?o.material.id-e.material.id:o.z!==e.z?o.z-e.z:o.id-e.id}function ay(o,e){return o.groupOrder!==e.groupOrder?o.groupOrder-e.groupOrder:o.renderOrder!==e.renderOrder?o.renderOrder-e.renderOrder:o.z!==e.z?e.z-o.z:o.id-e.id}function ry(){const o=[];let e=0;const i=[],r=[],l=[];function c(){e=0,i.length=0,r.length=0,l.length=0}function d(m,y,M,b,T,S){let x=o[e];return x===void 0?(x={id:m.id,object:m,geometry:y,material:M,groupOrder:b,renderOrder:m.renderOrder,z:T,group:S},o[e]=x):(x.id=m.id,x.object=m,x.geometry=y,x.material=M,x.groupOrder=b,x.renderOrder=m.renderOrder,x.z=T,x.group=S),e++,x}function h(m,y,M,b,T,S){const x=d(m,y,M,b,T,S);M.transmission>0?r.push(x):M.transparent===!0?l.push(x):i.push(x)}function p(m,y,M,b,T,S){const x=d(m,y,M,b,T,S);M.transmission>0?r.unshift(x):M.transparent===!0?l.unshift(x):i.unshift(x)}function g(m,y){i.length>1&&i.sort(m||GR),r.length>1&&r.sort(y||ay),l.length>1&&l.sort(y||ay)}function v(){for(let m=e,y=o.length;m<y;m++){const M=o[m];if(M.id===null)break;M.id=null,M.object=null,M.geometry=null,M.material=null,M.group=null}}return{opaque:i,transmissive:r,transparent:l,init:c,push:h,unshift:p,finish:v,sort:g}}function VR(){let o=new WeakMap;function e(r,l){const c=o.get(r);let d;return c===void 0?(d=new ry,o.set(r,[d])):l>=c.length?(d=new ry,c.push(d)):d=c[l],d}function i(){o=new WeakMap}return{get:e,dispose:i}}function kR(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let i;switch(e.type){case"DirectionalLight":i={direction:new Q,color:new Te};break;case"SpotLight":i={position:new Q,direction:new Q,color:new Te,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":i={position:new Q,color:new Te,distance:0,decay:0};break;case"HemisphereLight":i={direction:new Q,skyColor:new Te,groundColor:new Te};break;case"RectAreaLight":i={color:new Te,position:new Q,halfWidth:new Q,halfHeight:new Q};break}return o[e.id]=i,i}}}function jR(){const o={};return{get:function(e){if(o[e.id]!==void 0)return o[e.id];let i;switch(e.type){case"DirectionalLight":i={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Yt};break;case"SpotLight":i={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Yt};break;case"PointLight":i={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Yt,shadowCameraNear:1,shadowCameraFar:1e3};break}return o[e.id]=i,i}}}let XR=0;function WR(o,e){return(e.castShadow?2:0)-(o.castShadow?2:0)+(e.map?1:0)-(o.map?1:0)}function qR(o,e){const i=new kR,r=jR(),l={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0};for(let v=0;v<9;v++)l.probe.push(new Q);const c=new Q,d=new on,h=new on;function p(v,m){let y=0,M=0,b=0;for(let ct=0;ct<9;ct++)l.probe[ct].set(0,0,0);let T=0,S=0,x=0,z=0,C=0,N=0,I=0,G=0,D=0,K=0;v.sort(WR);const R=m===!0?Math.PI:1;for(let ct=0,vt=v.length;ct<vt;ct++){const et=v[ct],st=et.color,it=et.intensity,Z=et.distance,J=et.shadow&&et.shadow.map?et.shadow.map.texture:null;if(et.isAmbientLight)y+=st.r*it*R,M+=st.g*it*R,b+=st.b*it*R;else if(et.isLightProbe)for(let tt=0;tt<9;tt++)l.probe[tt].addScaledVector(et.sh.coefficients[tt],it);else if(et.isDirectionalLight){const tt=i.get(et);if(tt.color.copy(et.color).multiplyScalar(et.intensity*R),et.castShadow){const pt=et.shadow,ft=r.get(et);ft.shadowBias=pt.bias,ft.shadowNormalBias=pt.normalBias,ft.shadowRadius=pt.radius,ft.shadowMapSize=pt.mapSize,l.directionalShadow[T]=ft,l.directionalShadowMap[T]=J,l.directionalShadowMatrix[T]=et.shadow.matrix,N++}l.directional[T]=tt,T++}else if(et.isSpotLight){const tt=i.get(et);tt.position.setFromMatrixPosition(et.matrixWorld),tt.color.copy(st).multiplyScalar(it*R),tt.distance=Z,tt.coneCos=Math.cos(et.angle),tt.penumbraCos=Math.cos(et.angle*(1-et.penumbra)),tt.decay=et.decay,l.spot[x]=tt;const pt=et.shadow;if(et.map&&(l.spotLightMap[D]=et.map,D++,pt.updateMatrices(et),et.castShadow&&K++),l.spotLightMatrix[x]=pt.matrix,et.castShadow){const ft=r.get(et);ft.shadowBias=pt.bias,ft.shadowNormalBias=pt.normalBias,ft.shadowRadius=pt.radius,ft.shadowMapSize=pt.mapSize,l.spotShadow[x]=ft,l.spotShadowMap[x]=J,G++}x++}else if(et.isRectAreaLight){const tt=i.get(et);tt.color.copy(st).multiplyScalar(it),tt.halfWidth.set(et.width*.5,0,0),tt.halfHeight.set(0,et.height*.5,0),l.rectArea[z]=tt,z++}else if(et.isPointLight){const tt=i.get(et);if(tt.color.copy(et.color).multiplyScalar(et.intensity*R),tt.distance=et.distance,tt.decay=et.decay,et.castShadow){const pt=et.shadow,ft=r.get(et);ft.shadowBias=pt.bias,ft.shadowNormalBias=pt.normalBias,ft.shadowRadius=pt.radius,ft.shadowMapSize=pt.mapSize,ft.shadowCameraNear=pt.camera.near,ft.shadowCameraFar=pt.camera.far,l.pointShadow[S]=ft,l.pointShadowMap[S]=J,l.pointShadowMatrix[S]=et.shadow.matrix,I++}l.point[S]=tt,S++}else if(et.isHemisphereLight){const tt=i.get(et);tt.skyColor.copy(et.color).multiplyScalar(it*R),tt.groundColor.copy(et.groundColor).multiplyScalar(it*R),l.hemi[C]=tt,C++}}z>0&&(e.isWebGL2||o.has("OES_texture_float_linear")===!0?(l.rectAreaLTC1=Ht.LTC_FLOAT_1,l.rectAreaLTC2=Ht.LTC_FLOAT_2):o.has("OES_texture_half_float_linear")===!0?(l.rectAreaLTC1=Ht.LTC_HALF_1,l.rectAreaLTC2=Ht.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),l.ambient[0]=y,l.ambient[1]=M,l.ambient[2]=b;const U=l.hash;(U.directionalLength!==T||U.pointLength!==S||U.spotLength!==x||U.rectAreaLength!==z||U.hemiLength!==C||U.numDirectionalShadows!==N||U.numPointShadows!==I||U.numSpotShadows!==G||U.numSpotMaps!==D)&&(l.directional.length=T,l.spot.length=x,l.rectArea.length=z,l.point.length=S,l.hemi.length=C,l.directionalShadow.length=N,l.directionalShadowMap.length=N,l.pointShadow.length=I,l.pointShadowMap.length=I,l.spotShadow.length=G,l.spotShadowMap.length=G,l.directionalShadowMatrix.length=N,l.pointShadowMatrix.length=I,l.spotLightMatrix.length=G+D-K,l.spotLightMap.length=D,l.numSpotLightShadowsWithMaps=K,U.directionalLength=T,U.pointLength=S,U.spotLength=x,U.rectAreaLength=z,U.hemiLength=C,U.numDirectionalShadows=N,U.numPointShadows=I,U.numSpotShadows=G,U.numSpotMaps=D,l.version=XR++)}function g(v,m){let y=0,M=0,b=0,T=0,S=0;const x=m.matrixWorldInverse;for(let z=0,C=v.length;z<C;z++){const N=v[z];if(N.isDirectionalLight){const I=l.directional[y];I.direction.setFromMatrixPosition(N.matrixWorld),c.setFromMatrixPosition(N.target.matrixWorld),I.direction.sub(c),I.direction.transformDirection(x),y++}else if(N.isSpotLight){const I=l.spot[b];I.position.setFromMatrixPosition(N.matrixWorld),I.position.applyMatrix4(x),I.direction.setFromMatrixPosition(N.matrixWorld),c.setFromMatrixPosition(N.target.matrixWorld),I.direction.sub(c),I.direction.transformDirection(x),b++}else if(N.isRectAreaLight){const I=l.rectArea[T];I.position.setFromMatrixPosition(N.matrixWorld),I.position.applyMatrix4(x),h.identity(),d.copy(N.matrixWorld),d.premultiply(x),h.extractRotation(d),I.halfWidth.set(N.width*.5,0,0),I.halfHeight.set(0,N.height*.5,0),I.halfWidth.applyMatrix4(h),I.halfHeight.applyMatrix4(h),T++}else if(N.isPointLight){const I=l.point[M];I.position.setFromMatrixPosition(N.matrixWorld),I.position.applyMatrix4(x),M++}else if(N.isHemisphereLight){const I=l.hemi[S];I.direction.setFromMatrixPosition(N.matrixWorld),I.direction.transformDirection(x),S++}}}return{setup:p,setupView:g,state:l}}function sy(o,e){const i=new qR(o,e),r=[],l=[];function c(){r.length=0,l.length=0}function d(m){r.push(m)}function h(m){l.push(m)}function p(m){i.setup(r,m)}function g(m){i.setupView(r,m)}return{init:c,state:{lightsArray:r,shadowsArray:l,lights:i},setupLights:p,setupLightsView:g,pushLight:d,pushShadow:h}}function YR(o,e){let i=new WeakMap;function r(c,d=0){const h=i.get(c);let p;return h===void 0?(p=new sy(o,e),i.set(c,[p])):d>=h.length?(p=new sy(o,e),h.push(p)):p=h[d],p}function l(){i=new WeakMap}return{get:r,dispose:l}}class ZR extends vo{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=kb,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}}class KR extends vo{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}}const QR=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,JR=`uniform sampler2D shadow_pass;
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
}`;function $R(o,e,i){let r=new vp;const l=new Yt,c=new Yt,d=new Ze,h=new ZR({depthPacking:jb}),p=new KR,g={},v=i.maxTextureSize,m={[Zi]:Kn,[Kn]:Zi,[Mi]:Mi},y=new Ra({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Yt},radius:{value:4}},vertexShader:QR,fragmentShader:JR}),M=y.clone();M.defines.HORIZONTAL_PASS=1;const b=new wa;b.setAttribute("position",new Oi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const T=new Ve(b,y),S=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Wy;let x=this.type;this.render=function(I,G,D){if(S.enabled===!1||S.autoUpdate===!1&&S.needsUpdate===!1||I.length===0)return;const K=o.getRenderTarget(),R=o.getActiveCubeFace(),U=o.getActiveMipmapLevel(),ct=o.state;ct.setBlending(ba),ct.buffers.color.setClear(1,1,1,1),ct.buffers.depth.setTest(!0),ct.setScissorTest(!1);const vt=x!==xa&&this.type===xa,et=x===xa&&this.type!==xa;for(let st=0,it=I.length;st<it;st++){const Z=I[st],J=Z.shadow;if(J===void 0){console.warn("THREE.WebGLShadowMap:",Z,"has no shadow.");continue}if(J.autoUpdate===!1&&J.needsUpdate===!1)continue;l.copy(J.mapSize);const tt=J.getFrameExtents();if(l.multiply(tt),c.copy(J.mapSize),(l.x>v||l.y>v)&&(l.x>v&&(c.x=Math.floor(v/tt.x),l.x=c.x*tt.x,J.mapSize.x=c.x),l.y>v&&(c.y=Math.floor(v/tt.y),l.y=c.y*tt.y,J.mapSize.y=c.y)),J.map===null||vt===!0||et===!0){const ft=this.type!==xa?{minFilter:$e,magFilter:$e}:{};J.map!==null&&J.map.dispose(),J.map=new Aa(l.x,l.y,ft),J.map.texture.name=Z.name+".shadowMap",J.camera.updateProjectionMatrix()}o.setRenderTarget(J.map),o.clear();const pt=J.getViewportCount();for(let ft=0;ft<pt;ft++){const at=J.getViewport(ft);d.set(c.x*at.x,c.y*at.y,c.x*at.z,c.y*at.w),ct.viewport(d),J.updateMatrices(Z,ft),r=J.getFrustum(),N(G,D,J.camera,Z,this.type)}J.isPointLightShadow!==!0&&this.type===xa&&z(J,D),J.needsUpdate=!1}x=this.type,S.needsUpdate=!1,o.setRenderTarget(K,R,U)};function z(I,G){const D=e.update(T);y.defines.VSM_SAMPLES!==I.blurSamples&&(y.defines.VSM_SAMPLES=I.blurSamples,M.defines.VSM_SAMPLES=I.blurSamples,y.needsUpdate=!0,M.needsUpdate=!0),I.mapPass===null&&(I.mapPass=new Aa(l.x,l.y)),y.uniforms.shadow_pass.value=I.map.texture,y.uniforms.resolution.value=I.mapSize,y.uniforms.radius.value=I.radius,o.setRenderTarget(I.mapPass),o.clear(),o.renderBufferDirect(G,null,D,y,T,null),M.uniforms.shadow_pass.value=I.mapPass.texture,M.uniforms.resolution.value=I.mapSize,M.uniforms.radius.value=I.radius,o.setRenderTarget(I.map),o.clear(),o.renderBufferDirect(G,null,D,M,T,null)}function C(I,G,D,K){let R=null;const U=D.isPointLight===!0?I.customDistanceMaterial:I.customDepthMaterial;if(U!==void 0)R=U;else if(R=D.isPointLight===!0?p:h,o.localClippingEnabled&&G.clipShadows===!0&&Array.isArray(G.clippingPlanes)&&G.clippingPlanes.length!==0||G.displacementMap&&G.displacementScale!==0||G.alphaMap&&G.alphaTest>0||G.map&&G.alphaTest>0){const ct=R.uuid,vt=G.uuid;let et=g[ct];et===void 0&&(et={},g[ct]=et);let st=et[vt];st===void 0&&(st=R.clone(),et[vt]=st),R=st}if(R.visible=G.visible,R.wireframe=G.wireframe,K===xa?R.side=G.shadowSide!==null?G.shadowSide:G.side:R.side=G.shadowSide!==null?G.shadowSide:m[G.side],R.alphaMap=G.alphaMap,R.alphaTest=G.alphaTest,R.map=G.map,R.clipShadows=G.clipShadows,R.clippingPlanes=G.clippingPlanes,R.clipIntersection=G.clipIntersection,R.displacementMap=G.displacementMap,R.displacementScale=G.displacementScale,R.displacementBias=G.displacementBias,R.wireframeLinewidth=G.wireframeLinewidth,R.linewidth=G.linewidth,D.isPointLight===!0&&R.isMeshDistanceMaterial===!0){const ct=o.properties.get(R);ct.light=D}return R}function N(I,G,D,K,R){if(I.visible===!1)return;if(I.layers.test(G.layers)&&(I.isMesh||I.isLine||I.isPoints)&&(I.castShadow||I.receiveShadow&&R===xa)&&(!I.frustumCulled||r.intersectsObject(I))){I.modelViewMatrix.multiplyMatrices(D.matrixWorldInverse,I.matrixWorld);const vt=e.update(I),et=I.material;if(Array.isArray(et)){const st=vt.groups;for(let it=0,Z=st.length;it<Z;it++){const J=st[it],tt=et[J.materialIndex];if(tt&&tt.visible){const pt=C(I,tt,K,R);o.renderBufferDirect(D,null,vt,pt,I,J)}}}else if(et.visible){const st=C(I,et,K,R);o.renderBufferDirect(D,null,vt,st,I,null)}}const ct=I.children;for(let vt=0,et=ct.length;vt<et;vt++)N(ct[vt],G,D,K,R)}}function tw(o,e,i){const r=i.isWebGL2;function l(){let k=!1;const Ft=new Ze;let dt=null;const Rt=new Ze(0,0,0,0);return{setMask:function(Ut){dt!==Ut&&!k&&(o.colorMask(Ut,Ut,Ut,Ut),dt=Ut)},setLocked:function(Ut){k=Ut},setClear:function(Ut,de,Ee,Pe,zn){zn===!0&&(Ut*=Pe,de*=Pe,Ee*=Pe),Ft.set(Ut,de,Ee,Pe),Rt.equals(Ft)===!1&&(o.clearColor(Ut,de,Ee,Pe),Rt.copy(Ft))},reset:function(){k=!1,dt=null,Rt.set(-1,0,0,0)}}}function c(){let k=!1,Ft=null,dt=null,Rt=null;return{setTest:function(Ut){Ut?xt(o.DEPTH_TEST):Lt(o.DEPTH_TEST)},setMask:function(Ut){Ft!==Ut&&!k&&(o.depthMask(Ut),Ft=Ut)},setFunc:function(Ut){if(dt!==Ut){switch(Ut){case yb:o.depthFunc(o.NEVER);break;case xb:o.depthFunc(o.ALWAYS);break;case Sb:o.depthFunc(o.LESS);break;case np:o.depthFunc(o.LEQUAL);break;case Mb:o.depthFunc(o.EQUAL);break;case Eb:o.depthFunc(o.GEQUAL);break;case bb:o.depthFunc(o.GREATER);break;case Tb:o.depthFunc(o.NOTEQUAL);break;default:o.depthFunc(o.LEQUAL)}dt=Ut}},setLocked:function(Ut){k=Ut},setClear:function(Ut){Rt!==Ut&&(o.clearDepth(Ut),Rt=Ut)},reset:function(){k=!1,Ft=null,dt=null,Rt=null}}}function d(){let k=!1,Ft=null,dt=null,Rt=null,Ut=null,de=null,Ee=null,Pe=null,zn=null;return{setTest:function(Ae){k||(Ae?xt(o.STENCIL_TEST):Lt(o.STENCIL_TEST))},setMask:function(Ae){Ft!==Ae&&!k&&(o.stencilMask(Ae),Ft=Ae)},setFunc:function(Ae,je,Xe){(dt!==Ae||Rt!==je||Ut!==Xe)&&(o.stencilFunc(Ae,je,Xe),dt=Ae,Rt=je,Ut=Xe)},setOp:function(Ae,je,Xe){(de!==Ae||Ee!==je||Pe!==Xe)&&(o.stencilOp(Ae,je,Xe),de=Ae,Ee=je,Pe=Xe)},setLocked:function(Ae){k=Ae},setClear:function(Ae){zn!==Ae&&(o.clearStencil(Ae),zn=Ae)},reset:function(){k=!1,Ft=null,dt=null,Rt=null,Ut=null,de=null,Ee=null,Pe=null,zn=null}}}const h=new l,p=new c,g=new d,v=new WeakMap,m=new WeakMap;let y={},M={},b=new WeakMap,T=[],S=null,x=!1,z=null,C=null,N=null,I=null,G=null,D=null,K=null,R=!1,U=null,ct=null,vt=null,et=null,st=null;const it=o.getParameter(o.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let Z=!1,J=0;const tt=o.getParameter(o.VERSION);tt.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(tt)[1]),Z=J>=1):tt.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(tt)[1]),Z=J>=2);let pt=null,ft={};const at=o.getParameter(o.SCISSOR_BOX),F=o.getParameter(o.VIEWPORT),Et=new Ze().fromArray(at),w=new Ze().fromArray(F);function X(k,Ft,dt,Rt){const Ut=new Uint8Array(4),de=o.createTexture();o.bindTexture(k,de),o.texParameteri(k,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(k,o.TEXTURE_MAG_FILTER,o.NEAREST);for(let Ee=0;Ee<dt;Ee++)r&&(k===o.TEXTURE_3D||k===o.TEXTURE_2D_ARRAY)?o.texImage3D(Ft,0,o.RGBA,1,1,Rt,0,o.RGBA,o.UNSIGNED_BYTE,Ut):o.texImage2D(Ft+Ee,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,Ut);return de}const St={};St[o.TEXTURE_2D]=X(o.TEXTURE_2D,o.TEXTURE_2D,1),St[o.TEXTURE_CUBE_MAP]=X(o.TEXTURE_CUBE_MAP,o.TEXTURE_CUBE_MAP_POSITIVE_X,6),r&&(St[o.TEXTURE_2D_ARRAY]=X(o.TEXTURE_2D_ARRAY,o.TEXTURE_2D_ARRAY,1,1),St[o.TEXTURE_3D]=X(o.TEXTURE_3D,o.TEXTURE_3D,1,1)),h.setClear(0,0,0,1),p.setClear(1),g.setClear(0),xt(o.DEPTH_TEST),p.setFunc(np),qt(!1),se(Xv),xt(o.CULL_FACE),zt(ba);function xt(k){y[k]!==!0&&(o.enable(k),y[k]=!0)}function Lt(k){y[k]!==!1&&(o.disable(k),y[k]=!1)}function Gt(k,Ft){return M[k]!==Ft?(o.bindFramebuffer(k,Ft),M[k]=Ft,r&&(k===o.DRAW_FRAMEBUFFER&&(M[o.FRAMEBUFFER]=Ft),k===o.FRAMEBUFFER&&(M[o.DRAW_FRAMEBUFFER]=Ft)),!0):!1}function $t(k,Ft){let dt=T,Rt=!1;if(k)if(dt=b.get(Ft),dt===void 0&&(dt=[],b.set(Ft,dt)),k.isWebGLMultipleRenderTargets){const Ut=k.texture;if(dt.length!==Ut.length||dt[0]!==o.COLOR_ATTACHMENT0){for(let de=0,Ee=Ut.length;de<Ee;de++)dt[de]=o.COLOR_ATTACHMENT0+de;dt.length=Ut.length,Rt=!0}}else dt[0]!==o.COLOR_ATTACHMENT0&&(dt[0]=o.COLOR_ATTACHMENT0,Rt=!0);else dt[0]!==o.BACK&&(dt[0]=o.BACK,Rt=!0);Rt&&(i.isWebGL2?o.drawBuffers(dt):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(dt))}function bt(k){return S!==k?(o.useProgram(k),S=k,!0):!1}const V={[oo]:o.FUNC_ADD,[lb]:o.FUNC_SUBTRACT,[ub]:o.FUNC_REVERSE_SUBTRACT};if(r)V[Zv]=o.MIN,V[Kv]=o.MAX;else{const k=e.get("EXT_blend_minmax");k!==null&&(V[Zv]=k.MIN_EXT,V[Kv]=k.MAX_EXT)}const Tt={[cb]:o.ZERO,[fb]:o.ONE,[hb]:o.SRC_COLOR,[qy]:o.SRC_ALPHA,[_b]:o.SRC_ALPHA_SATURATE,[gb]:o.DST_COLOR,[pb]:o.DST_ALPHA,[db]:o.ONE_MINUS_SRC_COLOR,[Yy]:o.ONE_MINUS_SRC_ALPHA,[vb]:o.ONE_MINUS_DST_COLOR,[mb]:o.ONE_MINUS_DST_ALPHA};function zt(k,Ft,dt,Rt,Ut,de,Ee,Pe){if(k===ba){x===!0&&(Lt(o.BLEND),x=!1);return}if(x===!1&&(xt(o.BLEND),x=!0),k!==ob){if(k!==z||Pe!==R){if((C!==oo||G!==oo)&&(o.blendEquation(o.FUNC_ADD),C=oo,G=oo),Pe)switch(k){case uo:o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Wv:o.blendFunc(o.ONE,o.ONE);break;case qv:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case Yv:o.blendFuncSeparate(o.ZERO,o.SRC_COLOR,o.ZERO,o.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}else switch(k){case uo:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case Wv:o.blendFunc(o.SRC_ALPHA,o.ONE);break;case qv:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case Yv:o.blendFunc(o.ZERO,o.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",k);break}N=null,I=null,D=null,K=null,z=k,R=Pe}return}Ut=Ut||Ft,de=de||dt,Ee=Ee||Rt,(Ft!==C||Ut!==G)&&(o.blendEquationSeparate(V[Ft],V[Ut]),C=Ft,G=Ut),(dt!==N||Rt!==I||de!==D||Ee!==K)&&(o.blendFuncSeparate(Tt[dt],Tt[Rt],Tt[de],Tt[Ee]),N=dt,I=Rt,D=de,K=Ee),z=k,R=!1}function Kt(k,Ft){k.side===Mi?Lt(o.CULL_FACE):xt(o.CULL_FACE);let dt=k.side===Kn;Ft&&(dt=!dt),qt(dt),k.blending===uo&&k.transparent===!1?zt(ba):zt(k.blending,k.blendEquation,k.blendSrc,k.blendDst,k.blendEquationAlpha,k.blendSrcAlpha,k.blendDstAlpha,k.premultipliedAlpha),p.setFunc(k.depthFunc),p.setTest(k.depthTest),p.setMask(k.depthWrite),h.setMask(k.colorWrite);const Rt=k.stencilWrite;g.setTest(Rt),Rt&&(g.setMask(k.stencilWriteMask),g.setFunc(k.stencilFunc,k.stencilRef,k.stencilFuncMask),g.setOp(k.stencilFail,k.stencilZFail,k.stencilZPass)),Qt(k.polygonOffset,k.polygonOffsetFactor,k.polygonOffsetUnits),k.alphaToCoverage===!0?xt(o.SAMPLE_ALPHA_TO_COVERAGE):Lt(o.SAMPLE_ALPHA_TO_COVERAGE)}function qt(k){U!==k&&(k?o.frontFace(o.CW):o.frontFace(o.CCW),U=k)}function se(k){k!==ab?(xt(o.CULL_FACE),k!==ct&&(k===Xv?o.cullFace(o.BACK):k===rb?o.cullFace(o.FRONT):o.cullFace(o.FRONT_AND_BACK))):Lt(o.CULL_FACE),ct=k}function kt(k){k!==vt&&(Z&&o.lineWidth(k),vt=k)}function Qt(k,Ft,dt){k?(xt(o.POLYGON_OFFSET_FILL),(et!==Ft||st!==dt)&&(o.polygonOffset(Ft,dt),et=Ft,st=dt)):Lt(o.POLYGON_OFFSET_FILL)}function he(k){k?xt(o.SCISSOR_TEST):Lt(o.SCISSOR_TEST)}function Oe(k){k===void 0&&(k=o.TEXTURE0+it-1),pt!==k&&(o.activeTexture(k),pt=k)}function Ke(k,Ft,dt){dt===void 0&&(pt===null?dt=o.TEXTURE0+it-1:dt=pt);let Rt=ft[dt];Rt===void 0&&(Rt={type:void 0,texture:void 0},ft[dt]=Rt),(Rt.type!==k||Rt.texture!==Ft)&&(pt!==dt&&(o.activeTexture(dt),pt=dt),o.bindTexture(k,Ft||St[k]),Rt.type=k,Rt.texture=Ft)}function O(){const k=ft[pt];k!==void 0&&k.type!==void 0&&(o.bindTexture(k.type,null),k.type=void 0,k.texture=void 0)}function A(){try{o.compressedTexImage2D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ut(){try{o.compressedTexImage3D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function wt(){try{o.texSubImage2D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function At(){try{o.texSubImage3D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Ct(){try{o.compressedTexSubImage2D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function jt(){try{o.compressedTexSubImage3D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Dt(){try{o.texStorage2D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function ht(){try{o.texStorage3D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function B(){try{o.texImage2D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Mt(){try{o.texImage3D.apply(o,arguments)}catch(k){console.error("THREE.WebGLState:",k)}}function Bt(k){Et.equals(k)===!1&&(o.scissor(k.x,k.y,k.z,k.w),Et.copy(k))}function Nt(k){w.equals(k)===!1&&(o.viewport(k.x,k.y,k.z,k.w),w.copy(k))}function It(k,Ft){let dt=m.get(Ft);dt===void 0&&(dt=new WeakMap,m.set(Ft,dt));let Rt=dt.get(k);Rt===void 0&&(Rt=o.getUniformBlockIndex(Ft,k.name),dt.set(k,Rt))}function ae(k,Ft){const Rt=m.get(Ft).get(k);v.get(Ft)!==Rt&&(o.uniformBlockBinding(Ft,Rt,k.__bindingPointIndex),v.set(Ft,Rt))}function ve(){o.disable(o.BLEND),o.disable(o.CULL_FACE),o.disable(o.DEPTH_TEST),o.disable(o.POLYGON_OFFSET_FILL),o.disable(o.SCISSOR_TEST),o.disable(o.STENCIL_TEST),o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.blendEquation(o.FUNC_ADD),o.blendFunc(o.ONE,o.ZERO),o.blendFuncSeparate(o.ONE,o.ZERO,o.ONE,o.ZERO),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.depthMask(!0),o.depthFunc(o.LESS),o.clearDepth(1),o.stencilMask(4294967295),o.stencilFunc(o.ALWAYS,0,4294967295),o.stencilOp(o.KEEP,o.KEEP,o.KEEP),o.clearStencil(0),o.cullFace(o.BACK),o.frontFace(o.CCW),o.polygonOffset(0,0),o.activeTexture(o.TEXTURE0),o.bindFramebuffer(o.FRAMEBUFFER,null),r===!0&&(o.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),o.bindFramebuffer(o.READ_FRAMEBUFFER,null)),o.useProgram(null),o.lineWidth(1),o.scissor(0,0,o.canvas.width,o.canvas.height),o.viewport(0,0,o.canvas.width,o.canvas.height),y={},pt=null,ft={},M={},b=new WeakMap,T=[],S=null,x=!1,z=null,C=null,N=null,I=null,G=null,D=null,K=null,R=!1,U=null,ct=null,vt=null,et=null,st=null,Et.set(0,0,o.canvas.width,o.canvas.height),w.set(0,0,o.canvas.width,o.canvas.height),h.reset(),p.reset(),g.reset()}return{buffers:{color:h,depth:p,stencil:g},enable:xt,disable:Lt,bindFramebuffer:Gt,drawBuffers:$t,useProgram:bt,setBlending:zt,setMaterial:Kt,setFlipSided:qt,setCullFace:se,setLineWidth:kt,setPolygonOffset:Qt,setScissorTest:he,activeTexture:Oe,bindTexture:Ke,unbindTexture:O,compressedTexImage2D:A,compressedTexImage3D:ut,texImage2D:B,texImage3D:Mt,updateUBOMapping:It,uniformBlockBinding:ae,texStorage2D:Dt,texStorage3D:ht,texSubImage2D:wt,texSubImage3D:At,compressedTexSubImage2D:Ct,compressedTexSubImage3D:jt,scissor:Bt,viewport:Nt,reset:ve}}function ew(o,e,i,r,l,c,d){const h=l.isWebGL2,p=l.maxTextures,g=l.maxCubemapSize,v=l.maxTextureSize,m=l.maxSamples,y=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,M=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),b=new WeakMap;let T;const S=new WeakMap;let x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function z(O,A){return x?new OffscreenCanvas(O,A):Lc("canvas")}function C(O,A,ut,wt){let At=1;if((O.width>wt||O.height>wt)&&(At=wt/Math.max(O.width,O.height)),At<1||A===!0)if(typeof HTMLImageElement<"u"&&O instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&O instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&O instanceof ImageBitmap){const Ct=A?up:Math.floor,jt=Ct(At*O.width),Dt=Ct(At*O.height);T===void 0&&(T=z(jt,Dt));const ht=ut?z(jt,Dt):T;return ht.width=jt,ht.height=Dt,ht.getContext("2d").drawImage(O,0,0,jt,Dt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+O.width+"x"+O.height+") to ("+jt+"x"+Dt+")."),ht}else return"data"in O&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+O.width+"x"+O.height+")."),O;return O}function N(O){return b_(O.width)&&b_(O.height)}function I(O){return h?!1:O.wrapS!==Ui||O.wrapT!==Ui||O.minFilter!==$e&&O.minFilter!==xi}function G(O,A){return O.generateMipmaps&&A&&O.minFilter!==$e&&O.minFilter!==xi}function D(O){o.generateMipmap(O)}function K(O,A,ut,wt,At=!1){if(h===!1)return A;if(O!==null){if(o[O]!==void 0)return o[O];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+O+"'")}let Ct=A;return A===o.RED&&(ut===o.FLOAT&&(Ct=o.R32F),ut===o.HALF_FLOAT&&(Ct=o.R16F),ut===o.UNSIGNED_BYTE&&(Ct=o.R8)),A===o.RED_INTEGER&&(ut===o.UNSIGNED_BYTE&&(Ct=o.R8UI),ut===o.UNSIGNED_SHORT&&(Ct=o.R16UI),ut===o.UNSIGNED_INT&&(Ct=o.R32UI),ut===o.BYTE&&(Ct=o.R8I),ut===o.SHORT&&(Ct=o.R16I),ut===o.INT&&(Ct=o.R32I)),A===o.RG&&(ut===o.FLOAT&&(Ct=o.RG32F),ut===o.HALF_FLOAT&&(Ct=o.RG16F),ut===o.UNSIGNED_BYTE&&(Ct=o.RG8)),A===o.RGBA&&(ut===o.FLOAT&&(Ct=o.RGBA32F),ut===o.HALF_FLOAT&&(Ct=o.RGBA16F),ut===o.UNSIGNED_BYTE&&(Ct=wt===Ye&&At===!1?o.SRGB8_ALPHA8:o.RGBA8),ut===o.UNSIGNED_SHORT_4_4_4_4&&(Ct=o.RGBA4),ut===o.UNSIGNED_SHORT_5_5_5_1&&(Ct=o.RGB5_A1)),(Ct===o.R16F||Ct===o.R32F||Ct===o.RG16F||Ct===o.RG32F||Ct===o.RGBA16F||Ct===o.RGBA32F)&&e.get("EXT_color_buffer_float"),Ct}function R(O,A,ut){return G(O,ut)===!0||O.isFramebufferTexture&&O.minFilter!==$e&&O.minFilter!==xi?Math.log2(Math.max(A.width,A.height))+1:O.mipmaps!==void 0&&O.mipmaps.length>0?O.mipmaps.length:O.isCompressedTexture&&Array.isArray(O.image)?A.mipmaps.length:1}function U(O){return O===$e||O===Qv||O===yd?o.NEAREST:o.LINEAR}function ct(O){const A=O.target;A.removeEventListener("dispose",ct),et(A),A.isVideoTexture&&b.delete(A)}function vt(O){const A=O.target;A.removeEventListener("dispose",vt),it(A)}function et(O){const A=r.get(O);if(A.__webglInit===void 0)return;const ut=O.source,wt=S.get(ut);if(wt){const At=wt[A.__cacheKey];At.usedTimes--,At.usedTimes===0&&st(O),Object.keys(wt).length===0&&S.delete(ut)}r.remove(O)}function st(O){const A=r.get(O);o.deleteTexture(A.__webglTexture);const ut=O.source,wt=S.get(ut);delete wt[A.__cacheKey],d.memory.textures--}function it(O){const A=O.texture,ut=r.get(O),wt=r.get(A);if(wt.__webglTexture!==void 0&&(o.deleteTexture(wt.__webglTexture),d.memory.textures--),O.depthTexture&&O.depthTexture.dispose(),O.isWebGLCubeRenderTarget)for(let At=0;At<6;At++){if(Array.isArray(ut.__webglFramebuffer[At]))for(let Ct=0;Ct<ut.__webglFramebuffer[At].length;Ct++)o.deleteFramebuffer(ut.__webglFramebuffer[At][Ct]);else o.deleteFramebuffer(ut.__webglFramebuffer[At]);ut.__webglDepthbuffer&&o.deleteRenderbuffer(ut.__webglDepthbuffer[At])}else{if(Array.isArray(ut.__webglFramebuffer))for(let At=0;At<ut.__webglFramebuffer.length;At++)o.deleteFramebuffer(ut.__webglFramebuffer[At]);else o.deleteFramebuffer(ut.__webglFramebuffer);if(ut.__webglDepthbuffer&&o.deleteRenderbuffer(ut.__webglDepthbuffer),ut.__webglMultisampledFramebuffer&&o.deleteFramebuffer(ut.__webglMultisampledFramebuffer),ut.__webglColorRenderbuffer)for(let At=0;At<ut.__webglColorRenderbuffer.length;At++)ut.__webglColorRenderbuffer[At]&&o.deleteRenderbuffer(ut.__webglColorRenderbuffer[At]);ut.__webglDepthRenderbuffer&&o.deleteRenderbuffer(ut.__webglDepthRenderbuffer)}if(O.isWebGLMultipleRenderTargets)for(let At=0,Ct=A.length;At<Ct;At++){const jt=r.get(A[At]);jt.__webglTexture&&(o.deleteTexture(jt.__webglTexture),d.memory.textures--),r.remove(A[At])}r.remove(A),r.remove(O)}let Z=0;function J(){Z=0}function tt(){const O=Z;return O>=p&&console.warn("THREE.WebGLTextures: Trying to use "+O+" texture units while this GPU supports only "+p),Z+=1,O}function pt(O){const A=[];return A.push(O.wrapS),A.push(O.wrapT),A.push(O.wrapR||0),A.push(O.magFilter),A.push(O.minFilter),A.push(O.anisotropy),A.push(O.internalFormat),A.push(O.format),A.push(O.type),A.push(O.generateMipmaps),A.push(O.premultiplyAlpha),A.push(O.flipY),A.push(O.unpackAlignment),A.push(O.colorSpace),A.join()}function ft(O,A){const ut=r.get(O);if(O.isVideoTexture&&Oe(O),O.isRenderTargetTexture===!1&&O.version>0&&ut.__version!==O.version){const wt=O.image;if(wt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(wt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Gt(ut,O,A);return}}i.bindTexture(o.TEXTURE_2D,ut.__webglTexture,o.TEXTURE0+A)}function at(O,A){const ut=r.get(O);if(O.version>0&&ut.__version!==O.version){Gt(ut,O,A);return}i.bindTexture(o.TEXTURE_2D_ARRAY,ut.__webglTexture,o.TEXTURE0+A)}function F(O,A){const ut=r.get(O);if(O.version>0&&ut.__version!==O.version){Gt(ut,O,A);return}i.bindTexture(o.TEXTURE_3D,ut.__webglTexture,o.TEXTURE0+A)}function Et(O,A){const ut=r.get(O);if(O.version>0&&ut.__version!==O.version){$t(ut,O,A);return}i.bindTexture(o.TEXTURE_CUBE_MAP,ut.__webglTexture,o.TEXTURE0+A)}const w={[ap]:o.REPEAT,[Ui]:o.CLAMP_TO_EDGE,[rp]:o.MIRRORED_REPEAT},X={[$e]:o.NEAREST,[Qv]:o.NEAREST_MIPMAP_NEAREST,[yd]:o.NEAREST_MIPMAP_LINEAR,[xi]:o.LINEAR,[Nb]:o.LINEAR_MIPMAP_NEAREST,[Tl]:o.LINEAR_MIPMAP_LINEAR},St={[qb]:o.NEVER,[tT]:o.ALWAYS,[Yb]:o.LESS,[Kb]:o.LEQUAL,[Zb]:o.EQUAL,[$b]:o.GEQUAL,[Qb]:o.GREATER,[Jb]:o.NOTEQUAL};function xt(O,A,ut){if(ut?(o.texParameteri(O,o.TEXTURE_WRAP_S,w[A.wrapS]),o.texParameteri(O,o.TEXTURE_WRAP_T,w[A.wrapT]),(O===o.TEXTURE_3D||O===o.TEXTURE_2D_ARRAY)&&o.texParameteri(O,o.TEXTURE_WRAP_R,w[A.wrapR]),o.texParameteri(O,o.TEXTURE_MAG_FILTER,X[A.magFilter]),o.texParameteri(O,o.TEXTURE_MIN_FILTER,X[A.minFilter])):(o.texParameteri(O,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(O,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),(O===o.TEXTURE_3D||O===o.TEXTURE_2D_ARRAY)&&o.texParameteri(O,o.TEXTURE_WRAP_R,o.CLAMP_TO_EDGE),(A.wrapS!==Ui||A.wrapT!==Ui)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),o.texParameteri(O,o.TEXTURE_MAG_FILTER,U(A.magFilter)),o.texParameteri(O,o.TEXTURE_MIN_FILTER,U(A.minFilter)),A.minFilter!==$e&&A.minFilter!==xi&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),A.compareFunction&&(o.texParameteri(O,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(O,o.TEXTURE_COMPARE_FUNC,St[A.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){const wt=e.get("EXT_texture_filter_anisotropic");if(A.magFilter===$e||A.minFilter!==yd&&A.minFilter!==Tl||A.type===Ma&&e.has("OES_texture_float_linear")===!1||h===!1&&A.type===po&&e.has("OES_texture_half_float_linear")===!1)return;(A.anisotropy>1||r.get(A).__currentAnisotropy)&&(o.texParameterf(O,wt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(A.anisotropy,l.getMaxAnisotropy())),r.get(A).__currentAnisotropy=A.anisotropy)}}function Lt(O,A){let ut=!1;O.__webglInit===void 0&&(O.__webglInit=!0,A.addEventListener("dispose",ct));const wt=A.source;let At=S.get(wt);At===void 0&&(At={},S.set(wt,At));const Ct=pt(A);if(Ct!==O.__cacheKey){At[Ct]===void 0&&(At[Ct]={texture:o.createTexture(),usedTimes:0},d.memory.textures++,ut=!0),At[Ct].usedTimes++;const jt=At[O.__cacheKey];jt!==void 0&&(At[O.__cacheKey].usedTimes--,jt.usedTimes===0&&st(A)),O.__cacheKey=Ct,O.__webglTexture=At[Ct].texture}return ut}function Gt(O,A,ut){let wt=o.TEXTURE_2D;(A.isDataArrayTexture||A.isCompressedArrayTexture)&&(wt=o.TEXTURE_2D_ARRAY),A.isData3DTexture&&(wt=o.TEXTURE_3D);const At=Lt(O,A),Ct=A.source;i.bindTexture(wt,O.__webglTexture,o.TEXTURE0+ut);const jt=r.get(Ct);if(Ct.version!==jt.__version||At===!0){i.activeTexture(o.TEXTURE0+ut),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,A.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,A.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,o.NONE);const Dt=I(A)&&N(A.image)===!1;let ht=C(A.image,Dt,!1,v);ht=Ke(A,ht);const B=N(ht)||h,Mt=c.convert(A.format,A.colorSpace);let Bt=c.convert(A.type),Nt=K(A.internalFormat,Mt,Bt,A.colorSpace,A.isVideoTexture);xt(wt,A,B);let It;const ae=A.mipmaps,ve=h&&A.isVideoTexture!==!0,k=jt.__version===void 0||At===!0,Ft=R(A,ht,B);if(A.isDepthTexture)Nt=o.DEPTH_COMPONENT,h?A.type===Ma?Nt=o.DEPTH_COMPONENT32F:A.type===lr?Nt=o.DEPTH_COMPONENT24:A.type===Xr?Nt=o.DEPTH24_STENCIL8:Nt=o.DEPTH_COMPONENT16:A.type===Ma&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),A.format===Wr&&Nt===o.DEPTH_COMPONENT&&A.type!==mp&&A.type!==lr&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),A.type=lr,Bt=c.convert(A.type)),A.format===mo&&Nt===o.DEPTH_COMPONENT&&(Nt=o.DEPTH_STENCIL,A.type!==Xr&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),A.type=Xr,Bt=c.convert(A.type))),k&&(ve?i.texStorage2D(o.TEXTURE_2D,1,Nt,ht.width,ht.height):i.texImage2D(o.TEXTURE_2D,0,Nt,ht.width,ht.height,0,Mt,Bt,null));else if(A.isDataTexture)if(ae.length>0&&B){ve&&k&&i.texStorage2D(o.TEXTURE_2D,Ft,Nt,ae[0].width,ae[0].height);for(let dt=0,Rt=ae.length;dt<Rt;dt++)It=ae[dt],ve?i.texSubImage2D(o.TEXTURE_2D,dt,0,0,It.width,It.height,Mt,Bt,It.data):i.texImage2D(o.TEXTURE_2D,dt,Nt,It.width,It.height,0,Mt,Bt,It.data);A.generateMipmaps=!1}else ve?(k&&i.texStorage2D(o.TEXTURE_2D,Ft,Nt,ht.width,ht.height),i.texSubImage2D(o.TEXTURE_2D,0,0,0,ht.width,ht.height,Mt,Bt,ht.data)):i.texImage2D(o.TEXTURE_2D,0,Nt,ht.width,ht.height,0,Mt,Bt,ht.data);else if(A.isCompressedTexture)if(A.isCompressedArrayTexture){ve&&k&&i.texStorage3D(o.TEXTURE_2D_ARRAY,Ft,Nt,ae[0].width,ae[0].height,ht.depth);for(let dt=0,Rt=ae.length;dt<Rt;dt++)It=ae[dt],A.format!==Ni?Mt!==null?ve?i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,dt,0,0,0,It.width,It.height,ht.depth,Mt,It.data,0,0):i.compressedTexImage3D(o.TEXTURE_2D_ARRAY,dt,Nt,It.width,It.height,ht.depth,0,It.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ve?i.texSubImage3D(o.TEXTURE_2D_ARRAY,dt,0,0,0,It.width,It.height,ht.depth,Mt,Bt,It.data):i.texImage3D(o.TEXTURE_2D_ARRAY,dt,Nt,It.width,It.height,ht.depth,0,Mt,Bt,It.data)}else{ve&&k&&i.texStorage2D(o.TEXTURE_2D,Ft,Nt,ae[0].width,ae[0].height);for(let dt=0,Rt=ae.length;dt<Rt;dt++)It=ae[dt],A.format!==Ni?Mt!==null?ve?i.compressedTexSubImage2D(o.TEXTURE_2D,dt,0,0,It.width,It.height,Mt,It.data):i.compressedTexImage2D(o.TEXTURE_2D,dt,Nt,It.width,It.height,0,It.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ve?i.texSubImage2D(o.TEXTURE_2D,dt,0,0,It.width,It.height,Mt,Bt,It.data):i.texImage2D(o.TEXTURE_2D,dt,Nt,It.width,It.height,0,Mt,Bt,It.data)}else if(A.isDataArrayTexture)ve?(k&&i.texStorage3D(o.TEXTURE_2D_ARRAY,Ft,Nt,ht.width,ht.height,ht.depth),i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,ht.width,ht.height,ht.depth,Mt,Bt,ht.data)):i.texImage3D(o.TEXTURE_2D_ARRAY,0,Nt,ht.width,ht.height,ht.depth,0,Mt,Bt,ht.data);else if(A.isData3DTexture)ve?(k&&i.texStorage3D(o.TEXTURE_3D,Ft,Nt,ht.width,ht.height,ht.depth),i.texSubImage3D(o.TEXTURE_3D,0,0,0,0,ht.width,ht.height,ht.depth,Mt,Bt,ht.data)):i.texImage3D(o.TEXTURE_3D,0,Nt,ht.width,ht.height,ht.depth,0,Mt,Bt,ht.data);else if(A.isFramebufferTexture){if(k)if(ve)i.texStorage2D(o.TEXTURE_2D,Ft,Nt,ht.width,ht.height);else{let dt=ht.width,Rt=ht.height;for(let Ut=0;Ut<Ft;Ut++)i.texImage2D(o.TEXTURE_2D,Ut,Nt,dt,Rt,0,Mt,Bt,null),dt>>=1,Rt>>=1}}else if(ae.length>0&&B){ve&&k&&i.texStorage2D(o.TEXTURE_2D,Ft,Nt,ae[0].width,ae[0].height);for(let dt=0,Rt=ae.length;dt<Rt;dt++)It=ae[dt],ve?i.texSubImage2D(o.TEXTURE_2D,dt,0,0,Mt,Bt,It):i.texImage2D(o.TEXTURE_2D,dt,Nt,Mt,Bt,It);A.generateMipmaps=!1}else ve?(k&&i.texStorage2D(o.TEXTURE_2D,Ft,Nt,ht.width,ht.height),i.texSubImage2D(o.TEXTURE_2D,0,0,0,Mt,Bt,ht)):i.texImage2D(o.TEXTURE_2D,0,Nt,Mt,Bt,ht);G(A,B)&&D(wt),jt.__version=Ct.version,A.onUpdate&&A.onUpdate(A)}O.__version=A.version}function $t(O,A,ut){if(A.image.length!==6)return;const wt=Lt(O,A),At=A.source;i.bindTexture(o.TEXTURE_CUBE_MAP,O.__webglTexture,o.TEXTURE0+ut);const Ct=r.get(At);if(At.version!==Ct.__version||wt===!0){i.activeTexture(o.TEXTURE0+ut),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,A.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,A.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,A.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,o.NONE);const jt=A.isCompressedTexture||A.image[0].isCompressedTexture,Dt=A.image[0]&&A.image[0].isDataTexture,ht=[];for(let dt=0;dt<6;dt++)!jt&&!Dt?ht[dt]=C(A.image[dt],!1,!0,g):ht[dt]=Dt?A.image[dt].image:A.image[dt],ht[dt]=Ke(A,ht[dt]);const B=ht[0],Mt=N(B)||h,Bt=c.convert(A.format,A.colorSpace),Nt=c.convert(A.type),It=K(A.internalFormat,Bt,Nt,A.colorSpace),ae=h&&A.isVideoTexture!==!0,ve=Ct.__version===void 0||wt===!0;let k=R(A,B,Mt);xt(o.TEXTURE_CUBE_MAP,A,Mt);let Ft;if(jt){ae&&ve&&i.texStorage2D(o.TEXTURE_CUBE_MAP,k,It,B.width,B.height);for(let dt=0;dt<6;dt++){Ft=ht[dt].mipmaps;for(let Rt=0;Rt<Ft.length;Rt++){const Ut=Ft[Rt];A.format!==Ni?Bt!==null?ae?i.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Rt,0,0,Ut.width,Ut.height,Bt,Ut.data):i.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Rt,It,Ut.width,Ut.height,0,Ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ae?i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Rt,0,0,Ut.width,Ut.height,Bt,Nt,Ut.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Rt,It,Ut.width,Ut.height,0,Bt,Nt,Ut.data)}}}else{Ft=A.mipmaps,ae&&ve&&(Ft.length>0&&k++,i.texStorage2D(o.TEXTURE_CUBE_MAP,k,It,ht[0].width,ht[0].height));for(let dt=0;dt<6;dt++)if(Dt){ae?i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,ht[dt].width,ht[dt].height,Bt,Nt,ht[dt].data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,It,ht[dt].width,ht[dt].height,0,Bt,Nt,ht[dt].data);for(let Rt=0;Rt<Ft.length;Rt++){const de=Ft[Rt].image[dt].image;ae?i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Rt+1,0,0,de.width,de.height,Bt,Nt,de.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Rt+1,It,de.width,de.height,0,Bt,Nt,de.data)}}else{ae?i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,Bt,Nt,ht[dt]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,It,Bt,Nt,ht[dt]);for(let Rt=0;Rt<Ft.length;Rt++){const Ut=Ft[Rt];ae?i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Rt+1,0,0,Bt,Nt,Ut.image[dt]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Rt+1,It,Bt,Nt,Ut.image[dt])}}}G(A,Mt)&&D(o.TEXTURE_CUBE_MAP),Ct.__version=At.version,A.onUpdate&&A.onUpdate(A)}O.__version=A.version}function bt(O,A,ut,wt,At,Ct){const jt=c.convert(ut.format,ut.colorSpace),Dt=c.convert(ut.type),ht=K(ut.internalFormat,jt,Dt,ut.colorSpace);if(!r.get(A).__hasExternalTextures){const Mt=Math.max(1,A.width>>Ct),Bt=Math.max(1,A.height>>Ct);At===o.TEXTURE_3D||At===o.TEXTURE_2D_ARRAY?i.texImage3D(At,Ct,ht,Mt,Bt,A.depth,0,jt,Dt,null):i.texImage2D(At,Ct,ht,Mt,Bt,0,jt,Dt,null)}i.bindFramebuffer(o.FRAMEBUFFER,O),he(A)?y.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,wt,At,r.get(ut).__webglTexture,0,Qt(A)):(At===o.TEXTURE_2D||At>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&At<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,wt,At,r.get(ut).__webglTexture,Ct),i.bindFramebuffer(o.FRAMEBUFFER,null)}function V(O,A,ut){if(o.bindRenderbuffer(o.RENDERBUFFER,O),A.depthBuffer&&!A.stencilBuffer){let wt=o.DEPTH_COMPONENT16;if(ut||he(A)){const At=A.depthTexture;At&&At.isDepthTexture&&(At.type===Ma?wt=o.DEPTH_COMPONENT32F:At.type===lr&&(wt=o.DEPTH_COMPONENT24));const Ct=Qt(A);he(A)?y.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,Ct,wt,A.width,A.height):o.renderbufferStorageMultisample(o.RENDERBUFFER,Ct,wt,A.width,A.height)}else o.renderbufferStorage(o.RENDERBUFFER,wt,A.width,A.height);o.framebufferRenderbuffer(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.RENDERBUFFER,O)}else if(A.depthBuffer&&A.stencilBuffer){const wt=Qt(A);ut&&he(A)===!1?o.renderbufferStorageMultisample(o.RENDERBUFFER,wt,o.DEPTH24_STENCIL8,A.width,A.height):he(A)?y.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,wt,o.DEPTH24_STENCIL8,A.width,A.height):o.renderbufferStorage(o.RENDERBUFFER,o.DEPTH_STENCIL,A.width,A.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.RENDERBUFFER,O)}else{const wt=A.isWebGLMultipleRenderTargets===!0?A.texture:[A.texture];for(let At=0;At<wt.length;At++){const Ct=wt[At],jt=c.convert(Ct.format,Ct.colorSpace),Dt=c.convert(Ct.type),ht=K(Ct.internalFormat,jt,Dt,Ct.colorSpace),B=Qt(A);ut&&he(A)===!1?o.renderbufferStorageMultisample(o.RENDERBUFFER,B,ht,A.width,A.height):he(A)?y.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,B,ht,A.width,A.height):o.renderbufferStorage(o.RENDERBUFFER,ht,A.width,A.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function Tt(O,A){if(A&&A.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(i.bindFramebuffer(o.FRAMEBUFFER,O),!(A.depthTexture&&A.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!r.get(A.depthTexture).__webglTexture||A.depthTexture.image.width!==A.width||A.depthTexture.image.height!==A.height)&&(A.depthTexture.image.width=A.width,A.depthTexture.image.height=A.height,A.depthTexture.needsUpdate=!0),ft(A.depthTexture,0);const wt=r.get(A.depthTexture).__webglTexture,At=Qt(A);if(A.depthTexture.format===Wr)he(A)?y.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,wt,0,At):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,wt,0);else if(A.depthTexture.format===mo)he(A)?y.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,wt,0,At):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,wt,0);else throw new Error("Unknown depthTexture format")}function zt(O){const A=r.get(O),ut=O.isWebGLCubeRenderTarget===!0;if(O.depthTexture&&!A.__autoAllocateDepthBuffer){if(ut)throw new Error("target.depthTexture not supported in Cube render targets");Tt(A.__webglFramebuffer,O)}else if(ut){A.__webglDepthbuffer=[];for(let wt=0;wt<6;wt++)i.bindFramebuffer(o.FRAMEBUFFER,A.__webglFramebuffer[wt]),A.__webglDepthbuffer[wt]=o.createRenderbuffer(),V(A.__webglDepthbuffer[wt],O,!1)}else i.bindFramebuffer(o.FRAMEBUFFER,A.__webglFramebuffer),A.__webglDepthbuffer=o.createRenderbuffer(),V(A.__webglDepthbuffer,O,!1);i.bindFramebuffer(o.FRAMEBUFFER,null)}function Kt(O,A,ut){const wt=r.get(O);A!==void 0&&bt(wt.__webglFramebuffer,O,O.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),ut!==void 0&&zt(O)}function qt(O){const A=O.texture,ut=r.get(O),wt=r.get(A);O.addEventListener("dispose",vt),O.isWebGLMultipleRenderTargets!==!0&&(wt.__webglTexture===void 0&&(wt.__webglTexture=o.createTexture()),wt.__version=A.version,d.memory.textures++);const At=O.isWebGLCubeRenderTarget===!0,Ct=O.isWebGLMultipleRenderTargets===!0,jt=N(O)||h;if(At){ut.__webglFramebuffer=[];for(let Dt=0;Dt<6;Dt++)if(h&&A.mipmaps&&A.mipmaps.length>0){ut.__webglFramebuffer[Dt]=[];for(let ht=0;ht<A.mipmaps.length;ht++)ut.__webglFramebuffer[Dt][ht]=o.createFramebuffer()}else ut.__webglFramebuffer[Dt]=o.createFramebuffer()}else{if(h&&A.mipmaps&&A.mipmaps.length>0){ut.__webglFramebuffer=[];for(let Dt=0;Dt<A.mipmaps.length;Dt++)ut.__webglFramebuffer[Dt]=o.createFramebuffer()}else ut.__webglFramebuffer=o.createFramebuffer();if(Ct)if(l.drawBuffers){const Dt=O.texture;for(let ht=0,B=Dt.length;ht<B;ht++){const Mt=r.get(Dt[ht]);Mt.__webglTexture===void 0&&(Mt.__webglTexture=o.createTexture(),d.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(h&&O.samples>0&&he(O)===!1){const Dt=Ct?A:[A];ut.__webglMultisampledFramebuffer=o.createFramebuffer(),ut.__webglColorRenderbuffer=[],i.bindFramebuffer(o.FRAMEBUFFER,ut.__webglMultisampledFramebuffer);for(let ht=0;ht<Dt.length;ht++){const B=Dt[ht];ut.__webglColorRenderbuffer[ht]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,ut.__webglColorRenderbuffer[ht]);const Mt=c.convert(B.format,B.colorSpace),Bt=c.convert(B.type),Nt=K(B.internalFormat,Mt,Bt,B.colorSpace,O.isXRRenderTarget===!0),It=Qt(O);o.renderbufferStorageMultisample(o.RENDERBUFFER,It,Nt,O.width,O.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+ht,o.RENDERBUFFER,ut.__webglColorRenderbuffer[ht])}o.bindRenderbuffer(o.RENDERBUFFER,null),O.depthBuffer&&(ut.__webglDepthRenderbuffer=o.createRenderbuffer(),V(ut.__webglDepthRenderbuffer,O,!0)),i.bindFramebuffer(o.FRAMEBUFFER,null)}}if(At){i.bindTexture(o.TEXTURE_CUBE_MAP,wt.__webglTexture),xt(o.TEXTURE_CUBE_MAP,A,jt);for(let Dt=0;Dt<6;Dt++)if(h&&A.mipmaps&&A.mipmaps.length>0)for(let ht=0;ht<A.mipmaps.length;ht++)bt(ut.__webglFramebuffer[Dt][ht],O,A,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,ht);else bt(ut.__webglFramebuffer[Dt],O,A,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+Dt,0);G(A,jt)&&D(o.TEXTURE_CUBE_MAP),i.unbindTexture()}else if(Ct){const Dt=O.texture;for(let ht=0,B=Dt.length;ht<B;ht++){const Mt=Dt[ht],Bt=r.get(Mt);i.bindTexture(o.TEXTURE_2D,Bt.__webglTexture),xt(o.TEXTURE_2D,Mt,jt),bt(ut.__webglFramebuffer,O,Mt,o.COLOR_ATTACHMENT0+ht,o.TEXTURE_2D,0),G(Mt,jt)&&D(o.TEXTURE_2D)}i.unbindTexture()}else{let Dt=o.TEXTURE_2D;if((O.isWebGL3DRenderTarget||O.isWebGLArrayRenderTarget)&&(h?Dt=O.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),i.bindTexture(Dt,wt.__webglTexture),xt(Dt,A,jt),h&&A.mipmaps&&A.mipmaps.length>0)for(let ht=0;ht<A.mipmaps.length;ht++)bt(ut.__webglFramebuffer[ht],O,A,o.COLOR_ATTACHMENT0,Dt,ht);else bt(ut.__webglFramebuffer,O,A,o.COLOR_ATTACHMENT0,Dt,0);G(A,jt)&&D(Dt),i.unbindTexture()}O.depthBuffer&&zt(O)}function se(O){const A=N(O)||h,ut=O.isWebGLMultipleRenderTargets===!0?O.texture:[O.texture];for(let wt=0,At=ut.length;wt<At;wt++){const Ct=ut[wt];if(G(Ct,A)){const jt=O.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:o.TEXTURE_2D,Dt=r.get(Ct).__webglTexture;i.bindTexture(jt,Dt),D(jt),i.unbindTexture()}}}function kt(O){if(h&&O.samples>0&&he(O)===!1){const A=O.isWebGLMultipleRenderTargets?O.texture:[O.texture],ut=O.width,wt=O.height;let At=o.COLOR_BUFFER_BIT;const Ct=[],jt=O.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,Dt=r.get(O),ht=O.isWebGLMultipleRenderTargets===!0;if(ht)for(let B=0;B<A.length;B++)i.bindFramebuffer(o.FRAMEBUFFER,Dt.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+B,o.RENDERBUFFER,null),i.bindFramebuffer(o.FRAMEBUFFER,Dt.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+B,o.TEXTURE_2D,null,0);i.bindFramebuffer(o.READ_FRAMEBUFFER,Dt.__webglMultisampledFramebuffer),i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Dt.__webglFramebuffer);for(let B=0;B<A.length;B++){Ct.push(o.COLOR_ATTACHMENT0+B),O.depthBuffer&&Ct.push(jt);const Mt=Dt.__ignoreDepthValues!==void 0?Dt.__ignoreDepthValues:!1;if(Mt===!1&&(O.depthBuffer&&(At|=o.DEPTH_BUFFER_BIT),O.stencilBuffer&&(At|=o.STENCIL_BUFFER_BIT)),ht&&o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,Dt.__webglColorRenderbuffer[B]),Mt===!0&&(o.invalidateFramebuffer(o.READ_FRAMEBUFFER,[jt]),o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[jt])),ht){const Bt=r.get(A[B]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,Bt,0)}o.blitFramebuffer(0,0,ut,wt,0,0,ut,wt,At,o.NEAREST),M&&o.invalidateFramebuffer(o.READ_FRAMEBUFFER,Ct)}if(i.bindFramebuffer(o.READ_FRAMEBUFFER,null),i.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),ht)for(let B=0;B<A.length;B++){i.bindFramebuffer(o.FRAMEBUFFER,Dt.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+B,o.RENDERBUFFER,Dt.__webglColorRenderbuffer[B]);const Mt=r.get(A[B]).__webglTexture;i.bindFramebuffer(o.FRAMEBUFFER,Dt.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+B,o.TEXTURE_2D,Mt,0)}i.bindFramebuffer(o.DRAW_FRAMEBUFFER,Dt.__webglMultisampledFramebuffer)}}function Qt(O){return Math.min(m,O.samples)}function he(O){const A=r.get(O);return h&&O.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&A.__useRenderToTexture!==!1}function Oe(O){const A=d.render.frame;b.get(O)!==A&&(b.set(O,A),O.update())}function Ke(O,A){const ut=O.colorSpace,wt=O.format,At=O.type;return O.isCompressedTexture===!0||O.isVideoTexture===!0||O.format===op||ut!==Ki&&ut!==Yr&&(ut===Ye||ut===Pc?h===!1?e.has("EXT_sRGB")===!0&&wt===Ni?(O.format=op,O.minFilter=xi,O.generateMipmaps=!1):A=sx.sRGBToLinear(A):(wt!==Ni||At!==cr)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",ut)),A}this.allocateTextureUnit=tt,this.resetTextureUnits=J,this.setTexture2D=ft,this.setTexture2DArray=at,this.setTexture3D=F,this.setTextureCube=Et,this.rebindTextures=Kt,this.setupRenderTarget=qt,this.updateRenderTargetMipmap=se,this.updateMultisampleRenderTarget=kt,this.setupDepthRenderbuffer=zt,this.setupFrameBufferTexture=bt,this.useMultisampledRTT=he}const nw=0,mn=1;function iw(o,e,i){const r=i.isWebGL2;function l(c,d=Yr){let h;const p=d===Ye||d===Pc?mn:nw;if(c===cr)return o.UNSIGNED_BYTE;if(c===Jy)return o.UNSIGNED_SHORT_4_4_4_4;if(c===$y)return o.UNSIGNED_SHORT_5_5_5_1;if(c===Ob)return o.BYTE;if(c===Pb)return o.SHORT;if(c===mp)return o.UNSIGNED_SHORT;if(c===Qy)return o.INT;if(c===lr)return o.UNSIGNED_INT;if(c===Ma)return o.FLOAT;if(c===po)return r?o.HALF_FLOAT:(h=e.get("OES_texture_half_float"),h!==null?h.HALF_FLOAT_OES:null);if(c===zb)return o.ALPHA;if(c===Ni)return o.RGBA;if(c===Ib)return o.LUMINANCE;if(c===Bb)return o.LUMINANCE_ALPHA;if(c===Wr)return o.DEPTH_COMPONENT;if(c===mo)return o.DEPTH_STENCIL;if(c===op)return h=e.get("EXT_sRGB"),h!==null?h.SRGB_ALPHA_EXT:null;if(c===Fb)return o.RED;if(c===tx)return o.RED_INTEGER;if(c===Hb)return o.RG;if(c===ex)return o.RG_INTEGER;if(c===nx)return o.RGBA_INTEGER;if(c===xd||c===Sd||c===Md||c===Ed)if(p===mn)if(h=e.get("WEBGL_compressed_texture_s3tc_srgb"),h!==null){if(c===xd)return h.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(c===Sd)return h.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(c===Md)return h.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(c===Ed)return h.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(h=e.get("WEBGL_compressed_texture_s3tc"),h!==null){if(c===xd)return h.COMPRESSED_RGB_S3TC_DXT1_EXT;if(c===Sd)return h.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(c===Md)return h.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(c===Ed)return h.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(c===Jv||c===$v||c===t_||c===e_)if(h=e.get("WEBGL_compressed_texture_pvrtc"),h!==null){if(c===Jv)return h.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(c===$v)return h.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(c===t_)return h.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(c===e_)return h.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(c===Gb)return h=e.get("WEBGL_compressed_texture_etc1"),h!==null?h.COMPRESSED_RGB_ETC1_WEBGL:null;if(c===n_||c===i_)if(h=e.get("WEBGL_compressed_texture_etc"),h!==null){if(c===n_)return p===mn?h.COMPRESSED_SRGB8_ETC2:h.COMPRESSED_RGB8_ETC2;if(c===i_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:h.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(c===a_||c===r_||c===s_||c===o_||c===l_||c===u_||c===c_||c===f_||c===h_||c===d_||c===p_||c===m_||c===g_||c===v_)if(h=e.get("WEBGL_compressed_texture_astc"),h!==null){if(c===a_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:h.COMPRESSED_RGBA_ASTC_4x4_KHR;if(c===r_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:h.COMPRESSED_RGBA_ASTC_5x4_KHR;if(c===s_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:h.COMPRESSED_RGBA_ASTC_5x5_KHR;if(c===o_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:h.COMPRESSED_RGBA_ASTC_6x5_KHR;if(c===l_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:h.COMPRESSED_RGBA_ASTC_6x6_KHR;if(c===u_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:h.COMPRESSED_RGBA_ASTC_8x5_KHR;if(c===c_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:h.COMPRESSED_RGBA_ASTC_8x6_KHR;if(c===f_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:h.COMPRESSED_RGBA_ASTC_8x8_KHR;if(c===h_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:h.COMPRESSED_RGBA_ASTC_10x5_KHR;if(c===d_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:h.COMPRESSED_RGBA_ASTC_10x6_KHR;if(c===p_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:h.COMPRESSED_RGBA_ASTC_10x8_KHR;if(c===m_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:h.COMPRESSED_RGBA_ASTC_10x10_KHR;if(c===g_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:h.COMPRESSED_RGBA_ASTC_12x10_KHR;if(c===v_)return p===mn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:h.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(c===bd||c===__||c===y_)if(h=e.get("EXT_texture_compression_bptc"),h!==null){if(c===bd)return p===mn?h.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:h.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(c===__)return h.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(c===y_)return h.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(c===Vb||c===x_||c===S_||c===M_)if(h=e.get("EXT_texture_compression_rgtc"),h!==null){if(c===bd)return h.COMPRESSED_RED_RGTC1_EXT;if(c===x_)return h.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(c===S_)return h.COMPRESSED_RED_GREEN_RGTC2_EXT;if(c===M_)return h.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return c===Xr?r?o.UNSIGNED_INT_24_8:(h=e.get("WEBGL_depth_texture"),h!==null?h.UNSIGNED_INT_24_8_WEBGL:null):o[c]!==void 0?o[c]:null}return{convert:l}}class aw extends oi{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}}class Cn extends Pn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const rw={type:"move"};class qd{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Cn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Cn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new Q,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new Q),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Cn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new Q,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new Q),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){const i=this._hand;if(i)for(const r of e.hand.values())this._getHandJoint(i,r)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,i,r){let l=null,c=null,d=null;const h=this._targetRay,p=this._grip,g=this._hand;if(e&&i.session.visibilityState!=="visible-blurred"){if(g&&e.hand){d=!0;for(const T of e.hand.values()){const S=i.getJointPose(T,r),x=this._getHandJoint(g,T);S!==null&&(x.matrix.fromArray(S.transform.matrix),x.matrix.decompose(x.position,x.rotation,x.scale),x.matrixWorldNeedsUpdate=!0,x.jointRadius=S.radius),x.visible=S!==null}const v=g.joints["index-finger-tip"],m=g.joints["thumb-tip"],y=v.position.distanceTo(m.position),M=.02,b=.005;g.inputState.pinching&&y>M+b?(g.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!g.inputState.pinching&&y<=M-b&&(g.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else p!==null&&e.gripSpace&&(c=i.getPose(e.gripSpace,r),c!==null&&(p.matrix.fromArray(c.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,c.linearVelocity?(p.hasLinearVelocity=!0,p.linearVelocity.copy(c.linearVelocity)):p.hasLinearVelocity=!1,c.angularVelocity?(p.hasAngularVelocity=!0,p.angularVelocity.copy(c.angularVelocity)):p.hasAngularVelocity=!1));h!==null&&(l=i.getPose(e.targetRaySpace,r),l===null&&c!==null&&(l=c),l!==null&&(h.matrix.fromArray(l.transform.matrix),h.matrix.decompose(h.position,h.rotation,h.scale),h.matrixWorldNeedsUpdate=!0,l.linearVelocity?(h.hasLinearVelocity=!0,h.linearVelocity.copy(l.linearVelocity)):h.hasLinearVelocity=!1,l.angularVelocity?(h.hasAngularVelocity=!0,h.angularVelocity.copy(l.angularVelocity)):h.hasAngularVelocity=!1,this.dispatchEvent(rw)))}return h!==null&&(h.visible=l!==null),p!==null&&(p.visible=c!==null),g!==null&&(g.visible=d!==null),this}_getHandJoint(e,i){if(e.joints[i.jointName]===void 0){const r=new Cn;r.matrixAutoUpdate=!1,r.visible=!1,e.joints[i.jointName]=r,e.add(r)}return e.joints[i.jointName]}}class Tx extends On{constructor(e,i,r,l,c,d,h,p,g,v){if(v=v!==void 0?v:Wr,v!==Wr&&v!==mo)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");r===void 0&&v===Wr&&(r=lr),r===void 0&&v===mo&&(r=Xr),super(null,l,c,d,h,p,v,r,g),this.isDepthTexture=!0,this.image={width:e,height:i},this.magFilter=h!==void 0?h:$e,this.minFilter=p!==void 0?p:$e,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){const i=super.toJSON(e);return this.compareFunction!==null&&(i.compareFunction=this.compareFunction),i}}class sw extends Kr{constructor(e,i){super();const r=this;let l=null,c=1,d=null,h="local-floor",p=1,g=null,v=null,m=null,y=null,M=null,b=null;const T=i.getContextAttributes();let S=null,x=null;const z=[],C=[],N=new oi;N.layers.enable(1),N.viewport=new Ze;const I=new oi;I.layers.enable(2),I.viewport=new Ze;const G=[N,I],D=new aw;D.layers.enable(1),D.layers.enable(2);let K=null,R=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(at){let F=z[at];return F===void 0&&(F=new qd,z[at]=F),F.getTargetRaySpace()},this.getControllerGrip=function(at){let F=z[at];return F===void 0&&(F=new qd,z[at]=F),F.getGripSpace()},this.getHand=function(at){let F=z[at];return F===void 0&&(F=new qd,z[at]=F),F.getHandSpace()};function U(at){const F=C.indexOf(at.inputSource);if(F===-1)return;const Et=z[F];Et!==void 0&&(Et.update(at.inputSource,at.frame,g||d),Et.dispatchEvent({type:at.type,data:at.inputSource}))}function ct(){l.removeEventListener("select",U),l.removeEventListener("selectstart",U),l.removeEventListener("selectend",U),l.removeEventListener("squeeze",U),l.removeEventListener("squeezestart",U),l.removeEventListener("squeezeend",U),l.removeEventListener("end",ct),l.removeEventListener("inputsourceschange",vt);for(let at=0;at<z.length;at++){const F=C[at];F!==null&&(C[at]=null,z[at].disconnect(F))}K=null,R=null,e.setRenderTarget(S),M=null,y=null,m=null,l=null,x=null,ft.stop(),r.isPresenting=!1,r.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(at){c=at,r.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(at){h=at,r.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return g||d},this.setReferenceSpace=function(at){g=at},this.getBaseLayer=function(){return y!==null?y:M},this.getBinding=function(){return m},this.getFrame=function(){return b},this.getSession=function(){return l},this.setSession=async function(at){if(l=at,l!==null){if(S=e.getRenderTarget(),l.addEventListener("select",U),l.addEventListener("selectstart",U),l.addEventListener("selectend",U),l.addEventListener("squeeze",U),l.addEventListener("squeezestart",U),l.addEventListener("squeezeend",U),l.addEventListener("end",ct),l.addEventListener("inputsourceschange",vt),T.xrCompatible!==!0&&await i.makeXRCompatible(),l.renderState.layers===void 0||e.capabilities.isWebGL2===!1){const F={antialias:l.renderState.layers===void 0?T.antialias:!0,alpha:!0,depth:T.depth,stencil:T.stencil,framebufferScaleFactor:c};M=new XRWebGLLayer(l,i,F),l.updateRenderState({baseLayer:M}),x=new Aa(M.framebufferWidth,M.framebufferHeight,{format:Ni,type:cr,colorSpace:e.outputColorSpace,stencilBuffer:T.stencil})}else{let F=null,Et=null,w=null;T.depth&&(w=T.stencil?i.DEPTH24_STENCIL8:i.DEPTH_COMPONENT24,F=T.stencil?mo:Wr,Et=T.stencil?Xr:lr);const X={colorFormat:i.RGBA8,depthFormat:w,scaleFactor:c};m=new XRWebGLBinding(l,i),y=m.createProjectionLayer(X),l.updateRenderState({layers:[y]}),x=new Aa(y.textureWidth,y.textureHeight,{format:Ni,type:cr,depthTexture:new Tx(y.textureWidth,y.textureHeight,Et,void 0,void 0,void 0,void 0,void 0,void 0,F),stencilBuffer:T.stencil,colorSpace:e.outputColorSpace,samples:T.antialias?4:0});const St=e.properties.get(x);St.__ignoreDepthValues=y.ignoreDepthValues}x.isXRRenderTarget=!0,this.setFoveation(p),g=null,d=await l.requestReferenceSpace(h),ft.setContext(l),ft.start(),r.isPresenting=!0,r.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(l!==null)return l.environmentBlendMode};function vt(at){for(let F=0;F<at.removed.length;F++){const Et=at.removed[F],w=C.indexOf(Et);w>=0&&(C[w]=null,z[w].disconnect(Et))}for(let F=0;F<at.added.length;F++){const Et=at.added[F];let w=C.indexOf(Et);if(w===-1){for(let St=0;St<z.length;St++)if(St>=C.length){C.push(Et),w=St;break}else if(C[St]===null){C[St]=Et,w=St;break}if(w===-1)break}const X=z[w];X&&X.connect(Et)}}const et=new Q,st=new Q;function it(at,F,Et){et.setFromMatrixPosition(F.matrixWorld),st.setFromMatrixPosition(Et.matrixWorld);const w=et.distanceTo(st),X=F.projectionMatrix.elements,St=Et.projectionMatrix.elements,xt=X[14]/(X[10]-1),Lt=X[14]/(X[10]+1),Gt=(X[9]+1)/X[5],$t=(X[9]-1)/X[5],bt=(X[8]-1)/X[0],V=(St[8]+1)/St[0],Tt=xt*bt,zt=xt*V,Kt=w/(-bt+V),qt=Kt*-bt;F.matrixWorld.decompose(at.position,at.quaternion,at.scale),at.translateX(qt),at.translateZ(Kt),at.matrixWorld.compose(at.position,at.quaternion,at.scale),at.matrixWorldInverse.copy(at.matrixWorld).invert();const se=xt+Kt,kt=Lt+Kt,Qt=Tt-qt,he=zt+(w-qt),Oe=Gt*Lt/kt*se,Ke=$t*Lt/kt*se;at.projectionMatrix.makePerspective(Qt,he,Oe,Ke,se,kt),at.projectionMatrixInverse.copy(at.projectionMatrix).invert()}function Z(at,F){F===null?at.matrixWorld.copy(at.matrix):at.matrixWorld.multiplyMatrices(F.matrixWorld,at.matrix),at.matrixWorldInverse.copy(at.matrixWorld).invert()}this.updateCamera=function(at){if(l===null)return;D.near=I.near=N.near=at.near,D.far=I.far=N.far=at.far,(K!==D.near||R!==D.far)&&(l.updateRenderState({depthNear:D.near,depthFar:D.far}),K=D.near,R=D.far);const F=at.parent,Et=D.cameras;Z(D,F);for(let w=0;w<Et.length;w++)Z(Et[w],F);Et.length===2?it(D,N,I):D.projectionMatrix.copy(N.projectionMatrix),J(at,D,F)};function J(at,F,Et){Et===null?at.matrix.copy(F.matrixWorld):(at.matrix.copy(Et.matrixWorld),at.matrix.invert(),at.matrix.multiply(F.matrixWorld)),at.matrix.decompose(at.position,at.quaternion,at.scale),at.updateMatrixWorld(!0),at.projectionMatrix.copy(F.projectionMatrix),at.projectionMatrixInverse.copy(F.projectionMatrixInverse),at.isPerspectiveCamera&&(at.fov=lp*2*Math.atan(1/at.projectionMatrix.elements[5]),at.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(y===null&&M===null))return p},this.setFoveation=function(at){p=at,y!==null&&(y.fixedFoveation=at),M!==null&&M.fixedFoveation!==void 0&&(M.fixedFoveation=at)};let tt=null;function pt(at,F){if(v=F.getViewerPose(g||d),b=F,v!==null){const Et=v.views;M!==null&&(e.setRenderTargetFramebuffer(x,M.framebuffer),e.setRenderTarget(x));let w=!1;Et.length!==D.cameras.length&&(D.cameras.length=0,w=!0);for(let X=0;X<Et.length;X++){const St=Et[X];let xt=null;if(M!==null)xt=M.getViewport(St);else{const Gt=m.getViewSubImage(y,St);xt=Gt.viewport,X===0&&(e.setRenderTargetTextures(x,Gt.colorTexture,y.ignoreDepthValues?void 0:Gt.depthStencilTexture),e.setRenderTarget(x))}let Lt=G[X];Lt===void 0&&(Lt=new oi,Lt.layers.enable(X),Lt.viewport=new Ze,G[X]=Lt),Lt.matrix.fromArray(St.transform.matrix),Lt.matrix.decompose(Lt.position,Lt.quaternion,Lt.scale),Lt.projectionMatrix.fromArray(St.projectionMatrix),Lt.projectionMatrixInverse.copy(Lt.projectionMatrix).invert(),Lt.viewport.set(xt.x,xt.y,xt.width,xt.height),X===0&&(D.matrix.copy(Lt.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),w===!0&&D.cameras.push(Lt)}}for(let Et=0;Et<z.length;Et++){const w=C[Et],X=z[Et];w!==null&&X!==void 0&&X.update(w,F,g||d)}tt&&tt(at,F),F.detectedPlanes&&r.dispatchEvent({type:"planesdetected",data:F}),b=null}const ft=new yx;ft.setAnimationLoop(pt),this.setAnimationLoop=function(at){tt=at},this.dispose=function(){}}}function ow(o,e){function i(S,x){S.matrixAutoUpdate===!0&&S.updateMatrix(),x.value.copy(S.matrix)}function r(S,x){x.color.getRGB(S.fogColor.value,mx(o)),x.isFog?(S.fogNear.value=x.near,S.fogFar.value=x.far):x.isFogExp2&&(S.fogDensity.value=x.density)}function l(S,x,z,C,N){x.isMeshBasicMaterial||x.isMeshLambertMaterial?c(S,x):x.isMeshToonMaterial?(c(S,x),m(S,x)):x.isMeshPhongMaterial?(c(S,x),v(S,x)):x.isMeshStandardMaterial?(c(S,x),y(S,x),x.isMeshPhysicalMaterial&&M(S,x,N)):x.isMeshMatcapMaterial?(c(S,x),b(S,x)):x.isMeshDepthMaterial?c(S,x):x.isMeshDistanceMaterial?(c(S,x),T(S,x)):x.isMeshNormalMaterial?c(S,x):x.isLineBasicMaterial?(d(S,x),x.isLineDashedMaterial&&h(S,x)):x.isPointsMaterial?p(S,x,z,C):x.isSpriteMaterial?g(S,x):x.isShadowMaterial?(S.color.value.copy(x.color),S.opacity.value=x.opacity):x.isShaderMaterial&&(x.uniformsNeedUpdate=!1)}function c(S,x){S.opacity.value=x.opacity,x.color&&S.diffuse.value.copy(x.color),x.emissive&&S.emissive.value.copy(x.emissive).multiplyScalar(x.emissiveIntensity),x.map&&(S.map.value=x.map,i(x.map,S.mapTransform)),x.alphaMap&&(S.alphaMap.value=x.alphaMap,i(x.alphaMap,S.alphaMapTransform)),x.bumpMap&&(S.bumpMap.value=x.bumpMap,i(x.bumpMap,S.bumpMapTransform),S.bumpScale.value=x.bumpScale,x.side===Kn&&(S.bumpScale.value*=-1)),x.normalMap&&(S.normalMap.value=x.normalMap,i(x.normalMap,S.normalMapTransform),S.normalScale.value.copy(x.normalScale),x.side===Kn&&S.normalScale.value.negate()),x.displacementMap&&(S.displacementMap.value=x.displacementMap,i(x.displacementMap,S.displacementMapTransform),S.displacementScale.value=x.displacementScale,S.displacementBias.value=x.displacementBias),x.emissiveMap&&(S.emissiveMap.value=x.emissiveMap,i(x.emissiveMap,S.emissiveMapTransform)),x.specularMap&&(S.specularMap.value=x.specularMap,i(x.specularMap,S.specularMapTransform)),x.alphaTest>0&&(S.alphaTest.value=x.alphaTest);const z=e.get(x).envMap;if(z&&(S.envMap.value=z,S.flipEnvMap.value=z.isCubeTexture&&z.isRenderTargetTexture===!1?-1:1,S.reflectivity.value=x.reflectivity,S.ior.value=x.ior,S.refractionRatio.value=x.refractionRatio),x.lightMap){S.lightMap.value=x.lightMap;const C=o._useLegacyLights===!0?Math.PI:1;S.lightMapIntensity.value=x.lightMapIntensity*C,i(x.lightMap,S.lightMapTransform)}x.aoMap&&(S.aoMap.value=x.aoMap,S.aoMapIntensity.value=x.aoMapIntensity,i(x.aoMap,S.aoMapTransform))}function d(S,x){S.diffuse.value.copy(x.color),S.opacity.value=x.opacity,x.map&&(S.map.value=x.map,i(x.map,S.mapTransform))}function h(S,x){S.dashSize.value=x.dashSize,S.totalSize.value=x.dashSize+x.gapSize,S.scale.value=x.scale}function p(S,x,z,C){S.diffuse.value.copy(x.color),S.opacity.value=x.opacity,S.size.value=x.size*z,S.scale.value=C*.5,x.map&&(S.map.value=x.map,i(x.map,S.uvTransform)),x.alphaMap&&(S.alphaMap.value=x.alphaMap,i(x.alphaMap,S.alphaMapTransform)),x.alphaTest>0&&(S.alphaTest.value=x.alphaTest)}function g(S,x){S.diffuse.value.copy(x.color),S.opacity.value=x.opacity,S.rotation.value=x.rotation,x.map&&(S.map.value=x.map,i(x.map,S.mapTransform)),x.alphaMap&&(S.alphaMap.value=x.alphaMap,i(x.alphaMap,S.alphaMapTransform)),x.alphaTest>0&&(S.alphaTest.value=x.alphaTest)}function v(S,x){S.specular.value.copy(x.specular),S.shininess.value=Math.max(x.shininess,1e-4)}function m(S,x){x.gradientMap&&(S.gradientMap.value=x.gradientMap)}function y(S,x){S.metalness.value=x.metalness,x.metalnessMap&&(S.metalnessMap.value=x.metalnessMap,i(x.metalnessMap,S.metalnessMapTransform)),S.roughness.value=x.roughness,x.roughnessMap&&(S.roughnessMap.value=x.roughnessMap,i(x.roughnessMap,S.roughnessMapTransform)),e.get(x).envMap&&(S.envMapIntensity.value=x.envMapIntensity)}function M(S,x,z){S.ior.value=x.ior,x.sheen>0&&(S.sheenColor.value.copy(x.sheenColor).multiplyScalar(x.sheen),S.sheenRoughness.value=x.sheenRoughness,x.sheenColorMap&&(S.sheenColorMap.value=x.sheenColorMap,i(x.sheenColorMap,S.sheenColorMapTransform)),x.sheenRoughnessMap&&(S.sheenRoughnessMap.value=x.sheenRoughnessMap,i(x.sheenRoughnessMap,S.sheenRoughnessMapTransform))),x.clearcoat>0&&(S.clearcoat.value=x.clearcoat,S.clearcoatRoughness.value=x.clearcoatRoughness,x.clearcoatMap&&(S.clearcoatMap.value=x.clearcoatMap,i(x.clearcoatMap,S.clearcoatMapTransform)),x.clearcoatRoughnessMap&&(S.clearcoatRoughnessMap.value=x.clearcoatRoughnessMap,i(x.clearcoatRoughnessMap,S.clearcoatRoughnessMapTransform)),x.clearcoatNormalMap&&(S.clearcoatNormalMap.value=x.clearcoatNormalMap,i(x.clearcoatNormalMap,S.clearcoatNormalMapTransform),S.clearcoatNormalScale.value.copy(x.clearcoatNormalScale),x.side===Kn&&S.clearcoatNormalScale.value.negate())),x.iridescence>0&&(S.iridescence.value=x.iridescence,S.iridescenceIOR.value=x.iridescenceIOR,S.iridescenceThicknessMinimum.value=x.iridescenceThicknessRange[0],S.iridescenceThicknessMaximum.value=x.iridescenceThicknessRange[1],x.iridescenceMap&&(S.iridescenceMap.value=x.iridescenceMap,i(x.iridescenceMap,S.iridescenceMapTransform)),x.iridescenceThicknessMap&&(S.iridescenceThicknessMap.value=x.iridescenceThicknessMap,i(x.iridescenceThicknessMap,S.iridescenceThicknessMapTransform))),x.transmission>0&&(S.transmission.value=x.transmission,S.transmissionSamplerMap.value=z.texture,S.transmissionSamplerSize.value.set(z.width,z.height),x.transmissionMap&&(S.transmissionMap.value=x.transmissionMap,i(x.transmissionMap,S.transmissionMapTransform)),S.thickness.value=x.thickness,x.thicknessMap&&(S.thicknessMap.value=x.thicknessMap,i(x.thicknessMap,S.thicknessMapTransform)),S.attenuationDistance.value=x.attenuationDistance,S.attenuationColor.value.copy(x.attenuationColor)),x.anisotropy>0&&(S.anisotropyVector.value.set(x.anisotropy*Math.cos(x.anisotropyRotation),x.anisotropy*Math.sin(x.anisotropyRotation)),x.anisotropyMap&&(S.anisotropyMap.value=x.anisotropyMap,i(x.anisotropyMap,S.anisotropyMapTransform))),S.specularIntensity.value=x.specularIntensity,S.specularColor.value.copy(x.specularColor),x.specularColorMap&&(S.specularColorMap.value=x.specularColorMap,i(x.specularColorMap,S.specularColorMapTransform)),x.specularIntensityMap&&(S.specularIntensityMap.value=x.specularIntensityMap,i(x.specularIntensityMap,S.specularIntensityMapTransform))}function b(S,x){x.matcap&&(S.matcap.value=x.matcap)}function T(S,x){const z=e.get(x).light;S.referencePosition.value.setFromMatrixPosition(z.matrixWorld),S.nearDistance.value=z.shadow.camera.near,S.farDistance.value=z.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:l}}function lw(o,e,i,r){let l={},c={},d=[];const h=i.isWebGL2?o.getParameter(o.MAX_UNIFORM_BUFFER_BINDINGS):0;function p(z,C){const N=C.program;r.uniformBlockBinding(z,N)}function g(z,C){let N=l[z.id];N===void 0&&(b(z),N=v(z),l[z.id]=N,z.addEventListener("dispose",S));const I=C.program;r.updateUBOMapping(z,I);const G=e.render.frame;c[z.id]!==G&&(y(z),c[z.id]=G)}function v(z){const C=m();z.__bindingPointIndex=C;const N=o.createBuffer(),I=z.__size,G=z.usage;return o.bindBuffer(o.UNIFORM_BUFFER,N),o.bufferData(o.UNIFORM_BUFFER,I,G),o.bindBuffer(o.UNIFORM_BUFFER,null),o.bindBufferBase(o.UNIFORM_BUFFER,C,N),N}function m(){for(let z=0;z<h;z++)if(d.indexOf(z)===-1)return d.push(z),z;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function y(z){const C=l[z.id],N=z.uniforms,I=z.__cache;o.bindBuffer(o.UNIFORM_BUFFER,C);for(let G=0,D=N.length;G<D;G++){const K=N[G];if(M(K,G,I)===!0){const R=K.__offset,U=Array.isArray(K.value)?K.value:[K.value];let ct=0;for(let vt=0;vt<U.length;vt++){const et=U[vt],st=T(et);typeof et=="number"?(K.__data[0]=et,o.bufferSubData(o.UNIFORM_BUFFER,R+ct,K.__data)):et.isMatrix3?(K.__data[0]=et.elements[0],K.__data[1]=et.elements[1],K.__data[2]=et.elements[2],K.__data[3]=et.elements[0],K.__data[4]=et.elements[3],K.__data[5]=et.elements[4],K.__data[6]=et.elements[5],K.__data[7]=et.elements[0],K.__data[8]=et.elements[6],K.__data[9]=et.elements[7],K.__data[10]=et.elements[8],K.__data[11]=et.elements[0]):(et.toArray(K.__data,ct),ct+=st.storage/Float32Array.BYTES_PER_ELEMENT)}o.bufferSubData(o.UNIFORM_BUFFER,R,K.__data)}}o.bindBuffer(o.UNIFORM_BUFFER,null)}function M(z,C,N){const I=z.value;if(N[C]===void 0){if(typeof I=="number")N[C]=I;else{const G=Array.isArray(I)?I:[I],D=[];for(let K=0;K<G.length;K++)D.push(G[K].clone());N[C]=D}return!0}else if(typeof I=="number"){if(N[C]!==I)return N[C]=I,!0}else{const G=Array.isArray(N[C])?N[C]:[N[C]],D=Array.isArray(I)?I:[I];for(let K=0;K<G.length;K++){const R=G[K];if(R.equals(D[K])===!1)return R.copy(D[K]),!0}}return!1}function b(z){const C=z.uniforms;let N=0;const I=16;let G=0;for(let D=0,K=C.length;D<K;D++){const R=C[D],U={boundary:0,storage:0},ct=Array.isArray(R.value)?R.value:[R.value];for(let vt=0,et=ct.length;vt<et;vt++){const st=ct[vt],it=T(st);U.boundary+=it.boundary,U.storage+=it.storage}if(R.__data=new Float32Array(U.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=N,D>0){G=N%I;const vt=I-G;G!==0&&vt-U.boundary<0&&(N+=I-G,R.__offset=N)}N+=U.storage}return G=N%I,G>0&&(N+=I-G),z.__size=N,z.__cache={},this}function T(z){const C={boundary:0,storage:0};return typeof z=="number"?(C.boundary=4,C.storage=4):z.isVector2?(C.boundary=8,C.storage=8):z.isVector3||z.isColor?(C.boundary=16,C.storage=12):z.isVector4?(C.boundary=16,C.storage=16):z.isMatrix3?(C.boundary=48,C.storage=48):z.isMatrix4?(C.boundary=64,C.storage=64):z.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",z),C}function S(z){const C=z.target;C.removeEventListener("dispose",S);const N=d.indexOf(C.__bindingPointIndex);d.splice(N,1),o.deleteBuffer(l[C.id]),delete l[C.id],delete c[C.id]}function x(){for(const z in l)o.deleteBuffer(l[z]);d=[],l={},c={}}return{bind:p,update:g,dispose:x}}class Ax{constructor(e={}){const{canvas:i=iT(),context:r=null,depth:l=!0,stencil:c=!0,alpha:d=!1,antialias:h=!1,premultipliedAlpha:p=!0,preserveDrawingBuffer:g=!1,powerPreference:v="default",failIfMajorPerformanceCaveat:m=!1}=e;this.isWebGLRenderer=!0;let y;r!==null?y=r.getContextAttributes().alpha:y=d;const M=new Uint32Array(4),b=new Int32Array(4);let T=null,S=null;const x=[],z=[];this.domElement=i,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.outputColorSpace=Ye,this._useLegacyLights=!1,this.toneMapping=ur,this.toneMappingExposure=1;const C=this;let N=!1,I=0,G=0,D=null,K=-1,R=null;const U=new Ze,ct=new Ze;let vt=null;const et=new Te(0);let st=0,it=i.width,Z=i.height,J=1,tt=null,pt=null;const ft=new Ze(0,0,it,Z),at=new Ze(0,0,it,Z);let F=!1;const Et=new vp;let w=!1,X=!1,St=null;const xt=new on,Lt=new Yt,Gt=new Q,$t={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function bt(){return D===null?J:1}let V=r;function Tt(L,ot){for(let gt=0;gt<L.length;gt++){const lt=L[gt],mt=i.getContext(lt,ot);if(mt!==null)return mt}return null}try{const L={alpha:!0,depth:l,stencil:c,antialias:h,premultipliedAlpha:p,preserveDrawingBuffer:g,powerPreference:v,failIfMajorPerformanceCaveat:m};if("setAttribute"in i&&i.setAttribute("data-engine",`three.js r${pp}`),i.addEventListener("webglcontextlost",Ft,!1),i.addEventListener("webglcontextrestored",dt,!1),i.addEventListener("webglcontextcreationerror",Rt,!1),V===null){const ot=["webgl2","webgl","experimental-webgl"];if(C.isWebGL1Renderer===!0&&ot.shift(),V=Tt(ot,L),V===null)throw Tt(ot)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&V instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),V.getShaderPrecisionFormat===void 0&&(V.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(L){throw console.error("THREE.WebGLRenderer: "+L.message),L}let zt,Kt,qt,se,kt,Qt,he,Oe,Ke,O,A,ut,wt,At,Ct,jt,Dt,ht,B,Mt,Bt,Nt,It,ae;function ve(){zt=new y2(V),Kt=new d2(V,zt,e),zt.init(Kt),Nt=new iw(V,zt,Kt),qt=new tw(V,zt,Kt),se=new M2(V),kt=new HR,Qt=new ew(V,zt,qt,kt,Kt,Nt,se),he=new m2(C),Oe=new _2(C),Ke=new UT(V,Kt),It=new f2(V,zt,Ke,Kt),O=new x2(V,Ke,se,It),A=new A2(V,O,Ke,se),B=new T2(V,Kt,Qt),jt=new p2(kt),ut=new FR(C,he,Oe,zt,Kt,It,jt),wt=new ow(C,kt),At=new VR,Ct=new YR(zt,Kt),ht=new c2(C,he,Oe,qt,A,y,p),Dt=new $R(C,A,Kt),ae=new lw(V,se,Kt,qt),Mt=new h2(V,zt,se,Kt),Bt=new S2(V,zt,se,Kt),se.programs=ut.programs,C.capabilities=Kt,C.extensions=zt,C.properties=kt,C.renderLists=At,C.shadowMap=Dt,C.state=qt,C.info=se}ve();const k=new sw(C,V);this.xr=k,this.getContext=function(){return V},this.getContextAttributes=function(){return V.getContextAttributes()},this.forceContextLoss=function(){const L=zt.get("WEBGL_lose_context");L&&L.loseContext()},this.forceContextRestore=function(){const L=zt.get("WEBGL_lose_context");L&&L.restoreContext()},this.getPixelRatio=function(){return J},this.setPixelRatio=function(L){L!==void 0&&(J=L,this.setSize(it,Z,!1))},this.getSize=function(L){return L.set(it,Z)},this.setSize=function(L,ot,gt=!0){if(k.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}it=L,Z=ot,i.width=Math.floor(L*J),i.height=Math.floor(ot*J),gt===!0&&(i.style.width=L+"px",i.style.height=ot+"px"),this.setViewport(0,0,L,ot)},this.getDrawingBufferSize=function(L){return L.set(it*J,Z*J).floor()},this.setDrawingBufferSize=function(L,ot,gt){it=L,Z=ot,J=gt,i.width=Math.floor(L*gt),i.height=Math.floor(ot*gt),this.setViewport(0,0,L,ot)},this.getCurrentViewport=function(L){return L.copy(U)},this.getViewport=function(L){return L.copy(ft)},this.setViewport=function(L,ot,gt,lt){L.isVector4?ft.set(L.x,L.y,L.z,L.w):ft.set(L,ot,gt,lt),qt.viewport(U.copy(ft).multiplyScalar(J).floor())},this.getScissor=function(L){return L.copy(at)},this.setScissor=function(L,ot,gt,lt){L.isVector4?at.set(L.x,L.y,L.z,L.w):at.set(L,ot,gt,lt),qt.scissor(ct.copy(at).multiplyScalar(J).floor())},this.getScissorTest=function(){return F},this.setScissorTest=function(L){qt.setScissorTest(F=L)},this.setOpaqueSort=function(L){tt=L},this.setTransparentSort=function(L){pt=L},this.getClearColor=function(L){return L.copy(ht.getClearColor())},this.setClearColor=function(){ht.setClearColor.apply(ht,arguments)},this.getClearAlpha=function(){return ht.getClearAlpha()},this.setClearAlpha=function(){ht.setClearAlpha.apply(ht,arguments)},this.clear=function(L=!0,ot=!0,gt=!0){let lt=0;if(L){let mt=!1;if(D!==null){const Xt=D.texture.format;mt=Xt===nx||Xt===ex||Xt===tx}if(mt){const Xt=D.texture.type,Jt=Xt===cr||Xt===lr||Xt===mp||Xt===Xr||Xt===Jy||Xt===$y,ne=ht.getClearColor(),ie=ht.getClearAlpha(),ce=ne.r,te=ne.g,oe=ne.b;Jt?(M[0]=ce,M[1]=te,M[2]=oe,M[3]=ie,V.clearBufferuiv(V.COLOR,0,M)):(b[0]=ce,b[1]=te,b[2]=oe,b[3]=ie,V.clearBufferiv(V.COLOR,0,b))}else lt|=V.COLOR_BUFFER_BIT}ot&&(lt|=V.DEPTH_BUFFER_BIT),gt&&(lt|=V.STENCIL_BUFFER_BIT),V.clear(lt)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){i.removeEventListener("webglcontextlost",Ft,!1),i.removeEventListener("webglcontextrestored",dt,!1),i.removeEventListener("webglcontextcreationerror",Rt,!1),At.dispose(),Ct.dispose(),kt.dispose(),he.dispose(),Oe.dispose(),A.dispose(),It.dispose(),ae.dispose(),ut.dispose(),k.dispose(),k.removeEventListener("sessionstart",Ae),k.removeEventListener("sessionend",je),St&&(St.dispose(),St=null),Xe.stop()};function Ft(L){L.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),N=!0}function dt(){console.log("THREE.WebGLRenderer: Context Restored."),N=!1;const L=se.autoReset,ot=Dt.enabled,gt=Dt.autoUpdate,lt=Dt.needsUpdate,mt=Dt.type;ve(),se.autoReset=L,Dt.enabled=ot,Dt.autoUpdate=gt,Dt.needsUpdate=lt,Dt.type=mt}function Rt(L){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",L.statusMessage)}function Ut(L){const ot=L.target;ot.removeEventListener("dispose",Ut),de(ot)}function de(L){Ee(L),kt.remove(L)}function Ee(L){const ot=kt.get(L).programs;ot!==void 0&&(ot.forEach(function(gt){ut.releaseProgram(gt)}),L.isShaderMaterial&&ut.releaseShaderCache(L))}this.renderBufferDirect=function(L,ot,gt,lt,mt,Xt){ot===null&&(ot=$t);const Jt=mt.isMesh&&mt.matrixWorld.determinant()<0,ne=Ji(L,ot,gt,lt,mt);qt.setMaterial(lt,Jt);let ie=gt.index,ce=1;if(lt.wireframe===!0){if(ie=O.getWireframeAttribute(gt),ie===void 0)return;ce=2}const te=gt.drawRange,oe=gt.attributes.position;let ke=te.start*ce,Re=(te.start+te.count)*ce;Xt!==null&&(ke=Math.max(ke,Xt.start*ce),Re=Math.min(Re,(Xt.start+Xt.count)*ce)),ie!==null?(ke=Math.max(ke,0),Re=Math.min(Re,ie.count)):oe!=null&&(ke=Math.max(ke,0),Re=Math.min(Re,oe.count));const Ce=Re-ke;if(Ce<0||Ce===1/0)return;It.setup(mt,lt,ne,gt,ie);let We,Ie=Mt;if(ie!==null&&(We=Ke.get(ie),Ie=Bt,Ie.setIndex(We)),mt.isMesh)lt.wireframe===!0?(qt.setLineWidth(lt.wireframeLinewidth*bt()),Ie.setMode(V.LINES)):Ie.setMode(V.TRIANGLES);else if(mt.isLine){let pe=lt.linewidth;pe===void 0&&(pe=1),qt.setLineWidth(pe*bt()),mt.isLineSegments?Ie.setMode(V.LINES):mt.isLineLoop?Ie.setMode(V.LINE_LOOP):Ie.setMode(V.LINE_STRIP)}else mt.isPoints?Ie.setMode(V.POINTS):mt.isSprite&&Ie.setMode(V.TRIANGLES);if(mt.isInstancedMesh)Ie.renderInstances(ke,Ce,mt.count);else if(gt.isInstancedBufferGeometry){const pe=gt._maxInstanceCount!==void 0?gt._maxInstanceCount:1/0,yo=Math.min(gt.instanceCount,pe);Ie.renderInstances(ke,Ce,yo)}else Ie.render(ke,Ce)},this.compile=function(L,ot){function gt(lt,mt,Xt){lt.transparent===!0&&lt.side===Mi&&lt.forceSinglePass===!1?(lt.side=Kn,lt.needsUpdate=!0,Qi(lt,mt,Xt),lt.side=Zi,lt.needsUpdate=!0,Qi(lt,mt,Xt),lt.side=Mi):Qi(lt,mt,Xt)}S=Ct.get(L),S.init(),z.push(S),L.traverseVisible(function(lt){lt.isLight&&lt.layers.test(ot.layers)&&(S.pushLight(lt),lt.castShadow&&S.pushShadow(lt))}),S.setupLights(C._useLegacyLights),L.traverse(function(lt){const mt=lt.material;if(mt)if(Array.isArray(mt))for(let Xt=0;Xt<mt.length;Xt++){const Jt=mt[Xt];gt(Jt,L,lt)}else gt(mt,L,lt)}),z.pop(),S=null};let Pe=null;function zn(L){Pe&&Pe(L)}function Ae(){Xe.stop()}function je(){Xe.start()}const Xe=new yx;Xe.setAnimationLoop(zn),typeof self<"u"&&Xe.setContext(self),this.setAnimationLoop=function(L){Pe=L,k.setAnimationLoop(L),L===null?Xe.stop():Xe.start()},k.addEventListener("sessionstart",Ae),k.addEventListener("sessionend",je),this.render=function(L,ot){if(ot!==void 0&&ot.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;L.matrixWorldAutoUpdate===!0&&L.updateMatrixWorld(),ot.parent===null&&ot.matrixWorldAutoUpdate===!0&&ot.updateMatrixWorld(),k.enabled===!0&&k.isPresenting===!0&&(k.cameraAutoUpdate===!0&&k.updateCamera(ot),ot=k.getCamera()),L.isScene===!0&&L.onBeforeRender(C,L,ot,D),S=Ct.get(L,z.length),S.init(),z.push(S),xt.multiplyMatrices(ot.projectionMatrix,ot.matrixWorldInverse),Et.setFromProjectionMatrix(xt),X=this.localClippingEnabled,w=jt.init(this.clippingPlanes,X),T=At.get(L,x.length),T.init(),x.push(T),Dn(L,ot,0,C.sortObjects),T.finish(),C.sortObjects===!0&&T.sort(tt,pt),this.info.render.frame++,w===!0&&jt.beginShadows();const gt=S.state.shadowsArray;if(Dt.render(gt,L,ot),w===!0&&jt.endShadows(),this.info.autoReset===!0&&this.info.reset(),ht.render(T,L),S.setupLights(C._useLegacyLights),ot.isArrayCamera){const lt=ot.cameras;for(let mt=0,Xt=lt.length;mt<Xt;mt++){const Jt=lt[mt];Cl(T,L,Jt,Jt.viewport)}}else Cl(T,L,ot);D!==null&&(Qt.updateMultisampleRenderTarget(D),Qt.updateRenderTargetMipmap(D)),L.isScene===!0&&L.onAfterRender(C,L,ot),It.resetDefaultState(),K=-1,R=null,z.pop(),z.length>0?S=z[z.length-1]:S=null,x.pop(),x.length>0?T=x[x.length-1]:T=null};function Dn(L,ot,gt,lt){if(L.visible===!1)return;if(L.layers.test(ot.layers)){if(L.isGroup)gt=L.renderOrder;else if(L.isLOD)L.autoUpdate===!0&&L.update(ot);else if(L.isLight)S.pushLight(L),L.castShadow&&S.pushShadow(L);else if(L.isSprite){if(!L.frustumCulled||Et.intersectsSprite(L)){lt&&Gt.setFromMatrixPosition(L.matrixWorld).applyMatrix4(xt);const Jt=A.update(L),ne=L.material;ne.visible&&T.push(L,Jt,ne,gt,Gt.z,null)}}else if((L.isMesh||L.isLine||L.isPoints)&&(!L.frustumCulled||Et.intersectsObject(L))){const Jt=A.update(L),ne=L.material;if(lt&&(L.boundingSphere!==void 0?(L.boundingSphere===null&&L.computeBoundingSphere(),Gt.copy(L.boundingSphere.center)):(Jt.boundingSphere===null&&Jt.computeBoundingSphere(),Gt.copy(Jt.boundingSphere.center)),Gt.applyMatrix4(L.matrixWorld).applyMatrix4(xt)),Array.isArray(ne)){const ie=Jt.groups;for(let ce=0,te=ie.length;ce<te;ce++){const oe=ie[ce],ke=ne[oe.materialIndex];ke&&ke.visible&&T.push(L,Jt,ke,gt,Gt.z,oe)}}else ne.visible&&T.push(L,Jt,ne,gt,Gt.z,null)}}const Xt=L.children;for(let Jt=0,ne=Xt.length;Jt<ne;Jt++)Dn(Xt[Jt],ot,gt,lt)}function Cl(L,ot,gt,lt){const mt=L.opaque,Xt=L.transmissive,Jt=L.transparent;S.setupLightsView(gt),w===!0&&jt.setGlobalState(C.clippingPlanes,gt),Xt.length>0&&Hc(mt,Xt,ot,gt),lt&&qt.viewport(U.copy(lt)),mt.length>0&&Qr(mt,ot,gt),Xt.length>0&&Qr(Xt,ot,gt),Jt.length>0&&Qr(Jt,ot,gt),qt.buffers.depth.setTest(!0),qt.buffers.depth.setMask(!0),qt.buffers.color.setMask(!0),qt.setPolygonOffset(!1)}function Hc(L,ot,gt,lt){const mt=Kt.isWebGL2;St===null&&(St=new Aa(1,1,{generateMipmaps:!0,type:zt.has("EXT_color_buffer_half_float")?po:cr,minFilter:Tl,samples:mt?4:0})),C.getDrawingBufferSize(Lt),mt?St.setSize(Lt.x,Lt.y):St.setSize(up(Lt.x),up(Lt.y));const Xt=C.getRenderTarget();C.setRenderTarget(St),C.getClearColor(et),st=C.getClearAlpha(),st<1&&C.setClearColor(16777215,.5),C.clear();const Jt=C.toneMapping;C.toneMapping=ur,Qr(L,gt,lt),Qt.updateMultisampleRenderTarget(St),Qt.updateRenderTargetMipmap(St);let ne=!1;for(let ie=0,ce=ot.length;ie<ce;ie++){const te=ot[ie],oe=te.object,ke=te.geometry,Re=te.material,Ce=te.group;if(Re.side===Mi&&oe.layers.test(lt.layers)){const We=Re.side;Re.side=Kn,Re.needsUpdate=!0,hr(oe,gt,lt,ke,Re,Ce),Re.side=We,Re.needsUpdate=!0,ne=!0}}ne===!0&&(Qt.updateMultisampleRenderTarget(St),Qt.updateRenderTargetMipmap(St)),C.setRenderTarget(Xt),C.setClearColor(et,st),C.toneMapping=Jt}function Qr(L,ot,gt){const lt=ot.isScene===!0?ot.overrideMaterial:null;for(let mt=0,Xt=L.length;mt<Xt;mt++){const Jt=L[mt],ne=Jt.object,ie=Jt.geometry,ce=lt===null?Jt.material:lt,te=Jt.group;ne.layers.test(gt.layers)&&hr(ne,ot,gt,ie,ce,te)}}function hr(L,ot,gt,lt,mt,Xt){L.onBeforeRender(C,ot,gt,lt,mt,Xt),L.modelViewMatrix.multiplyMatrices(gt.matrixWorldInverse,L.matrixWorld),L.normalMatrix.getNormalMatrix(L.modelViewMatrix),mt.onBeforeRender(C,ot,gt,lt,L,Xt),mt.transparent===!0&&mt.side===Mi&&mt.forceSinglePass===!1?(mt.side=Kn,mt.needsUpdate=!0,C.renderBufferDirect(gt,ot,lt,mt,L,Xt),mt.side=Zi,mt.needsUpdate=!0,C.renderBufferDirect(gt,ot,lt,mt,L,Xt),mt.side=Mi):C.renderBufferDirect(gt,ot,lt,mt,L,Xt),L.onAfterRender(C,ot,gt,lt,mt,Xt)}function Qi(L,ot,gt){ot.isScene!==!0&&(ot=$t);const lt=kt.get(L),mt=S.state.lights,Xt=S.state.shadowsArray,Jt=mt.state.version,ne=ut.getParameters(L,mt.state,Xt,ot,gt),ie=ut.getProgramCacheKey(ne);let ce=lt.programs;lt.environment=L.isMeshStandardMaterial?ot.environment:null,lt.fog=ot.fog,lt.envMap=(L.isMeshStandardMaterial?Oe:he).get(L.envMap||lt.environment),ce===void 0&&(L.addEventListener("dispose",Ut),ce=new Map,lt.programs=ce);let te=ce.get(ie);if(te!==void 0){if(lt.currentProgram===te&&lt.lightsStateVersion===Jt)return dr(L,ne),te}else ne.uniforms=ut.getUniforms(L),L.onBuild(gt,ne,C),L.onBeforeCompile(ne,C),te=ut.acquireProgram(ne,ie),ce.set(ie,te),lt.uniforms=ne.uniforms;const oe=lt.uniforms;(!L.isShaderMaterial&&!L.isRawShaderMaterial||L.clipping===!0)&&(oe.clippingPlanes=jt.uniform),dr(L,ne),lt.needsLights=pr(L),lt.lightsStateVersion=Jt,lt.needsLights&&(oe.ambientLightColor.value=mt.state.ambient,oe.lightProbe.value=mt.state.probe,oe.directionalLights.value=mt.state.directional,oe.directionalLightShadows.value=mt.state.directionalShadow,oe.spotLights.value=mt.state.spot,oe.spotLightShadows.value=mt.state.spotShadow,oe.rectAreaLights.value=mt.state.rectArea,oe.ltc_1.value=mt.state.rectAreaLTC1,oe.ltc_2.value=mt.state.rectAreaLTC2,oe.pointLights.value=mt.state.point,oe.pointLightShadows.value=mt.state.pointShadow,oe.hemisphereLights.value=mt.state.hemi,oe.directionalShadowMap.value=mt.state.directionalShadowMap,oe.directionalShadowMatrix.value=mt.state.directionalShadowMatrix,oe.spotShadowMap.value=mt.state.spotShadowMap,oe.spotLightMatrix.value=mt.state.spotLightMatrix,oe.spotLightMap.value=mt.state.spotLightMap,oe.pointShadowMap.value=mt.state.pointShadowMap,oe.pointShadowMatrix.value=mt.state.pointShadowMatrix);const ke=te.getUniforms(),Re=Ac.seqWithValue(ke.seq,oe);return lt.currentProgram=te,lt.uniformsList=Re,te}function dr(L,ot){const gt=kt.get(L);gt.outputColorSpace=ot.outputColorSpace,gt.instancing=ot.instancing,gt.instancingColor=ot.instancingColor,gt.skinning=ot.skinning,gt.morphTargets=ot.morphTargets,gt.morphNormals=ot.morphNormals,gt.morphColors=ot.morphColors,gt.morphTargetsCount=ot.morphTargetsCount,gt.numClippingPlanes=ot.numClippingPlanes,gt.numIntersection=ot.numClipIntersection,gt.vertexAlphas=ot.vertexAlphas,gt.vertexTangents=ot.vertexTangents,gt.toneMapping=ot.toneMapping}function Ji(L,ot,gt,lt,mt){ot.isScene!==!0&&(ot=$t),Qt.resetTextureUnits();const Xt=ot.fog,Jt=lt.isMeshStandardMaterial?ot.environment:null,ne=D===null?C.outputColorSpace:D.isXRRenderTarget===!0?D.texture.colorSpace:Ki,ie=(lt.isMeshStandardMaterial?Oe:he).get(lt.envMap||Jt),ce=lt.vertexColors===!0&&!!gt.attributes.color&&gt.attributes.color.itemSize===4,te=!!gt.attributes.tangent&&(!!lt.normalMap||lt.anisotropy>0),oe=!!gt.morphAttributes.position,ke=!!gt.morphAttributes.normal,Re=!!gt.morphAttributes.color;let Ce=ur;lt.toneMapped&&(D===null||D.isXRRenderTarget===!0)&&(Ce=C.toneMapping);const We=gt.morphAttributes.position||gt.morphAttributes.normal||gt.morphAttributes.color,Ie=We!==void 0?We.length:0,pe=kt.get(lt),yo=S.state.lights;if(w===!0&&(X===!0||L!==R)){const ln=L===R&&lt.id===K;jt.setState(lt,L,ln)}let tn=!1;lt.version===pe.__version?(pe.needsLights&&pe.lightsStateVersion!==yo.state.version||pe.outputColorSpace!==ne||mt.isInstancedMesh&&pe.instancing===!1||!mt.isInstancedMesh&&pe.instancing===!0||mt.isSkinnedMesh&&pe.skinning===!1||!mt.isSkinnedMesh&&pe.skinning===!0||mt.isInstancedMesh&&pe.instancingColor===!0&&mt.instanceColor===null||mt.isInstancedMesh&&pe.instancingColor===!1&&mt.instanceColor!==null||pe.envMap!==ie||lt.fog===!0&&pe.fog!==Xt||pe.numClippingPlanes!==void 0&&(pe.numClippingPlanes!==jt.numPlanes||pe.numIntersection!==jt.numIntersection)||pe.vertexAlphas!==ce||pe.vertexTangents!==te||pe.morphTargets!==oe||pe.morphNormals!==ke||pe.morphColors!==Re||pe.toneMapping!==Ce||Kt.isWebGL2===!0&&pe.morphTargetsCount!==Ie)&&(tn=!0):(tn=!0,pe.__version=lt.version);let Pi=pe.currentProgram;tn===!0&&(Pi=Qi(lt,ot,mt));let Ca=!1,zi=!1,Da=!1;const Qe=Pi.getUniforms(),jn=pe.uniforms;if(qt.useProgram(Pi.program)&&(Ca=!0,zi=!0,Da=!0),lt.id!==K&&(K=lt.id,zi=!0),Ca||R!==L){Qe.setValue(V,"projectionMatrix",L.projectionMatrix),Qe.setValue(V,"viewMatrix",L.matrixWorldInverse);const ln=Qe.map.cameraPosition;ln!==void 0&&ln.setValue(V,Gt.setFromMatrixPosition(L.matrixWorld)),Kt.logarithmicDepthBuffer&&Qe.setValue(V,"logDepthBufFC",2/(Math.log(L.far+1)/Math.LN2)),(lt.isMeshPhongMaterial||lt.isMeshToonMaterial||lt.isMeshLambertMaterial||lt.isMeshBasicMaterial||lt.isMeshStandardMaterial||lt.isShaderMaterial)&&Qe.setValue(V,"isOrthographic",L.isOrthographicCamera===!0),R!==L&&(R=L,zi=!0,Da=!0)}if(mt.isSkinnedMesh){Qe.setOptional(V,mt,"bindMatrix"),Qe.setOptional(V,mt,"bindMatrixInverse");const ln=mt.skeleton;ln&&(Kt.floatVertexTextures?(ln.boneTexture===null&&ln.computeBoneTexture(),Qe.setValue(V,"boneTexture",ln.boneTexture,Qt),Qe.setValue(V,"boneTextureSize",ln.boneTextureSize)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}const $i=gt.morphAttributes;if(($i.position!==void 0||$i.normal!==void 0||$i.color!==void 0&&Kt.isWebGL2===!0)&&B.update(mt,gt,Pi),(zi||pe.receiveShadow!==mt.receiveShadow)&&(pe.receiveShadow=mt.receiveShadow,Qe.setValue(V,"receiveShadow",mt.receiveShadow)),lt.isMeshGouraudMaterial&&lt.envMap!==null&&(jn.envMap.value=ie,jn.flipEnvMap.value=ie.isCubeTexture&&ie.isRenderTargetTexture===!1?-1:1),zi&&(Qe.setValue(V,"toneMappingExposure",C.toneMappingExposure),pe.needsLights&&Jr(jn,Da),Xt&&lt.fog===!0&&wt.refreshFogUniforms(jn,Xt),wt.refreshMaterialUniforms(jn,lt,J,Z,St),Ac.upload(V,pe.uniformsList,jn,Qt)),lt.isShaderMaterial&&lt.uniformsNeedUpdate===!0&&(Ac.upload(V,pe.uniformsList,jn,Qt),lt.uniformsNeedUpdate=!1),lt.isSpriteMaterial&&Qe.setValue(V,"center",mt.center),Qe.setValue(V,"modelViewMatrix",mt.modelViewMatrix),Qe.setValue(V,"normalMatrix",mt.normalMatrix),Qe.setValue(V,"modelMatrix",mt.matrixWorld),lt.isShaderMaterial||lt.isRawShaderMaterial){const ln=lt.uniformsGroups;for(let en=0,Dl=ln.length;en<Dl;en++)if(Kt.isWebGL2){const xo=ln[en];ae.update(xo,Pi),ae.bind(xo,Pi)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Pi}function Jr(L,ot){L.ambientLightColor.needsUpdate=ot,L.lightProbe.needsUpdate=ot,L.directionalLights.needsUpdate=ot,L.directionalLightShadows.needsUpdate=ot,L.pointLights.needsUpdate=ot,L.pointLightShadows.needsUpdate=ot,L.spotLights.needsUpdate=ot,L.spotLightShadows.needsUpdate=ot,L.rectAreaLights.needsUpdate=ot,L.hemisphereLights.needsUpdate=ot}function pr(L){return L.isMeshLambertMaterial||L.isMeshToonMaterial||L.isMeshPhongMaterial||L.isMeshStandardMaterial||L.isShadowMaterial||L.isShaderMaterial&&L.lights===!0}this.getActiveCubeFace=function(){return I},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return D},this.setRenderTargetTextures=function(L,ot,gt){kt.get(L.texture).__webglTexture=ot,kt.get(L.depthTexture).__webglTexture=gt;const lt=kt.get(L);lt.__hasExternalTextures=!0,lt.__hasExternalTextures&&(lt.__autoAllocateDepthBuffer=gt===void 0,lt.__autoAllocateDepthBuffer||zt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),lt.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(L,ot){const gt=kt.get(L);gt.__webglFramebuffer=ot,gt.__useDefaultFramebuffer=ot===void 0},this.setRenderTarget=function(L,ot=0,gt=0){D=L,I=ot,G=gt;let lt=!0,mt=null,Xt=!1,Jt=!1;if(L){const ie=kt.get(L);ie.__useDefaultFramebuffer!==void 0?(qt.bindFramebuffer(V.FRAMEBUFFER,null),lt=!1):ie.__webglFramebuffer===void 0?Qt.setupRenderTarget(L):ie.__hasExternalTextures&&Qt.rebindTextures(L,kt.get(L.texture).__webglTexture,kt.get(L.depthTexture).__webglTexture);const ce=L.texture;(ce.isData3DTexture||ce.isDataArrayTexture||ce.isCompressedArrayTexture)&&(Jt=!0);const te=kt.get(L).__webglFramebuffer;L.isWebGLCubeRenderTarget?(Array.isArray(te[ot])?mt=te[ot][gt]:mt=te[ot],Xt=!0):Kt.isWebGL2&&L.samples>0&&Qt.useMultisampledRTT(L)===!1?mt=kt.get(L).__webglMultisampledFramebuffer:Array.isArray(te)?mt=te[gt]:mt=te,U.copy(L.viewport),ct.copy(L.scissor),vt=L.scissorTest}else U.copy(ft).multiplyScalar(J).floor(),ct.copy(at).multiplyScalar(J).floor(),vt=F;if(qt.bindFramebuffer(V.FRAMEBUFFER,mt)&&Kt.drawBuffers&&lt&&qt.drawBuffers(L,mt),qt.viewport(U),qt.scissor(ct),qt.setScissorTest(vt),Xt){const ie=kt.get(L.texture);V.framebufferTexture2D(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,V.TEXTURE_CUBE_MAP_POSITIVE_X+ot,ie.__webglTexture,gt)}else if(Jt){const ie=kt.get(L.texture),ce=ot||0;V.framebufferTextureLayer(V.FRAMEBUFFER,V.COLOR_ATTACHMENT0,ie.__webglTexture,gt||0,ce)}K=-1},this.readRenderTargetPixels=function(L,ot,gt,lt,mt,Xt,Jt){if(!(L&&L.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ne=kt.get(L).__webglFramebuffer;if(L.isWebGLCubeRenderTarget&&Jt!==void 0&&(ne=ne[Jt]),ne){qt.bindFramebuffer(V.FRAMEBUFFER,ne);try{const ie=L.texture,ce=ie.format,te=ie.type;if(ce!==Ni&&Nt.convert(ce)!==V.getParameter(V.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const oe=te===po&&(zt.has("EXT_color_buffer_half_float")||Kt.isWebGL2&&zt.has("EXT_color_buffer_float"));if(te!==cr&&Nt.convert(te)!==V.getParameter(V.IMPLEMENTATION_COLOR_READ_TYPE)&&!(te===Ma&&(Kt.isWebGL2||zt.has("OES_texture_float")||zt.has("WEBGL_color_buffer_float")))&&!oe){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}ot>=0&&ot<=L.width-lt&&gt>=0&&gt<=L.height-mt&&V.readPixels(ot,gt,lt,mt,Nt.convert(ce),Nt.convert(te),Xt)}finally{const ie=D!==null?kt.get(D).__webglFramebuffer:null;qt.bindFramebuffer(V.FRAMEBUFFER,ie)}}},this.copyFramebufferToTexture=function(L,ot,gt=0){const lt=Math.pow(2,-gt),mt=Math.floor(ot.image.width*lt),Xt=Math.floor(ot.image.height*lt);Qt.setTexture2D(ot,0),V.copyTexSubImage2D(V.TEXTURE_2D,gt,0,0,L.x,L.y,mt,Xt),qt.unbindTexture()},this.copyTextureToTexture=function(L,ot,gt,lt=0){const mt=ot.image.width,Xt=ot.image.height,Jt=Nt.convert(gt.format),ne=Nt.convert(gt.type);Qt.setTexture2D(gt,0),V.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,gt.flipY),V.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,gt.premultiplyAlpha),V.pixelStorei(V.UNPACK_ALIGNMENT,gt.unpackAlignment),ot.isDataTexture?V.texSubImage2D(V.TEXTURE_2D,lt,L.x,L.y,mt,Xt,Jt,ne,ot.image.data):ot.isCompressedTexture?V.compressedTexSubImage2D(V.TEXTURE_2D,lt,L.x,L.y,ot.mipmaps[0].width,ot.mipmaps[0].height,Jt,ot.mipmaps[0].data):V.texSubImage2D(V.TEXTURE_2D,lt,L.x,L.y,Jt,ne,ot.image),lt===0&&gt.generateMipmaps&&V.generateMipmap(V.TEXTURE_2D),qt.unbindTexture()},this.copyTextureToTexture3D=function(L,ot,gt,lt,mt=0){if(C.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const Xt=L.max.x-L.min.x+1,Jt=L.max.y-L.min.y+1,ne=L.max.z-L.min.z+1,ie=Nt.convert(lt.format),ce=Nt.convert(lt.type);let te;if(lt.isData3DTexture)Qt.setTexture3D(lt,0),te=V.TEXTURE_3D;else if(lt.isDataArrayTexture)Qt.setTexture2DArray(lt,0),te=V.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}V.pixelStorei(V.UNPACK_FLIP_Y_WEBGL,lt.flipY),V.pixelStorei(V.UNPACK_PREMULTIPLY_ALPHA_WEBGL,lt.premultiplyAlpha),V.pixelStorei(V.UNPACK_ALIGNMENT,lt.unpackAlignment);const oe=V.getParameter(V.UNPACK_ROW_LENGTH),ke=V.getParameter(V.UNPACK_IMAGE_HEIGHT),Re=V.getParameter(V.UNPACK_SKIP_PIXELS),Ce=V.getParameter(V.UNPACK_SKIP_ROWS),We=V.getParameter(V.UNPACK_SKIP_IMAGES),Ie=gt.isCompressedTexture?gt.mipmaps[0]:gt.image;V.pixelStorei(V.UNPACK_ROW_LENGTH,Ie.width),V.pixelStorei(V.UNPACK_IMAGE_HEIGHT,Ie.height),V.pixelStorei(V.UNPACK_SKIP_PIXELS,L.min.x),V.pixelStorei(V.UNPACK_SKIP_ROWS,L.min.y),V.pixelStorei(V.UNPACK_SKIP_IMAGES,L.min.z),gt.isDataTexture||gt.isData3DTexture?V.texSubImage3D(te,mt,ot.x,ot.y,ot.z,Xt,Jt,ne,ie,ce,Ie.data):gt.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),V.compressedTexSubImage3D(te,mt,ot.x,ot.y,ot.z,Xt,Jt,ne,ie,Ie.data)):V.texSubImage3D(te,mt,ot.x,ot.y,ot.z,Xt,Jt,ne,ie,ce,Ie),V.pixelStorei(V.UNPACK_ROW_LENGTH,oe),V.pixelStorei(V.UNPACK_IMAGE_HEIGHT,ke),V.pixelStorei(V.UNPACK_SKIP_PIXELS,Re),V.pixelStorei(V.UNPACK_SKIP_ROWS,Ce),V.pixelStorei(V.UNPACK_SKIP_IMAGES,We),mt===0&&lt.generateMipmaps&&V.generateMipmap(te),qt.unbindTexture()},this.initTexture=function(L){L.isCubeTexture?Qt.setTextureCube(L,0):L.isData3DTexture?Qt.setTexture3D(L,0):L.isDataArrayTexture||L.isCompressedArrayTexture?Qt.setTexture2DArray(L,0):Qt.setTexture2D(L,0),qt.unbindTexture()},this.resetState=function(){I=0,G=0,D=null,qt.reset(),It.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ea}get physicallyCorrectLights(){return console.warn("THREE.WebGLRenderer: The property .physicallyCorrectLights has been removed. Set renderer.useLegacyLights instead."),!this.useLegacyLights}set physicallyCorrectLights(e){console.warn("THREE.WebGLRenderer: The property .physicallyCorrectLights has been removed. Set renderer.useLegacyLights instead."),this.useLegacyLights=!e}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Ye?qr:ix}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===qr?Ye:Ki}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}}class uw extends Ax{}uw.prototype.isWebGL1Renderer=!0;class cw extends Pn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,i){return super.copy(e,i),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){const i=super.toJSON(e);return this.fog!==null&&(i.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(i.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(i.object.backgroundIntensity=this.backgroundIntensity),i}}class fw{constructor(e,i){this.isInterleavedBuffer=!0,this.array=e,this.stride=i,this.count=e!==void 0?e.length/i:0,this.usage=sp,this.updateRange={offset:0,count:-1},this.version=0,this.uuid=fr()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,i,r){e*=this.stride,r*=i.stride;for(let l=0,c=this.stride;l<c;l++)this.array[e+l]=i.array[r+l];return this}set(e,i=0){return this.array.set(e,i),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=fr()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const i=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),r=new this.constructor(i,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=fr()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Gn=new Q;class Uc{constructor(e,i,r,l=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=i,this.offset=r,this.normalized=l}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let i=0,r=this.data.count;i<r;i++)Gn.fromBufferAttribute(this,i),Gn.applyMatrix4(e),this.setXYZ(i,Gn.x,Gn.y,Gn.z);return this}applyNormalMatrix(e){for(let i=0,r=this.count;i<r;i++)Gn.fromBufferAttribute(this,i),Gn.applyNormalMatrix(e),this.setXYZ(i,Gn.x,Gn.y,Gn.z);return this}transformDirection(e){for(let i=0,r=this.count;i<r;i++)Gn.fromBufferAttribute(this,i),Gn.transformDirection(e),this.setXYZ(i,Gn.x,Gn.y,Gn.z);return this}setX(e,i){return this.normalized&&(i=Fe(i,this.array)),this.data.array[e*this.data.stride+this.offset]=i,this}setY(e,i){return this.normalized&&(i=Fe(i,this.array)),this.data.array[e*this.data.stride+this.offset+1]=i,this}setZ(e,i){return this.normalized&&(i=Fe(i,this.array)),this.data.array[e*this.data.stride+this.offset+2]=i,this}setW(e,i){return this.normalized&&(i=Fe(i,this.array)),this.data.array[e*this.data.stride+this.offset+3]=i,this}getX(e){let i=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(i=Sa(i,this.array)),i}getY(e){let i=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(i=Sa(i,this.array)),i}getZ(e){let i=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(i=Sa(i,this.array)),i}getW(e){let i=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(i=Sa(i,this.array)),i}setXY(e,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(i=Fe(i,this.array),r=Fe(r,this.array)),this.data.array[e+0]=i,this.data.array[e+1]=r,this}setXYZ(e,i,r,l){return e=e*this.data.stride+this.offset,this.normalized&&(i=Fe(i,this.array),r=Fe(r,this.array),l=Fe(l,this.array)),this.data.array[e+0]=i,this.data.array[e+1]=r,this.data.array[e+2]=l,this}setXYZW(e,i,r,l,c){return e=e*this.data.stride+this.offset,this.normalized&&(i=Fe(i,this.array),r=Fe(r,this.array),l=Fe(l,this.array),c=Fe(c,this.array)),this.data.array[e+0]=i,this.data.array[e+1]=r,this.data.array[e+2]=l,this.data.array[e+3]=c,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const i=[];for(let r=0;r<this.count;r++){const l=r*this.data.stride+this.offset;for(let c=0;c<this.itemSize;c++)i.push(this.data.array[l+c])}return new Oi(new this.array.constructor(i),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new Uc(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const i=[];for(let r=0;r<this.count;r++){const l=r*this.data.stride+this.offset;for(let c=0;c<this.itemSize;c++)i.push(this.data.array[l+c])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:i,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class Rx extends vo{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Te(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}}let io;const ml=new Q,ao=new Q,ro=new Q,so=new Yt,gl=new Yt,wx=new on,_c=new Q,vl=new Q,yc=new Q,oy=new Yt,Yd=new Yt,ly=new Yt;class hw extends Pn{constructor(e){if(super(),this.isSprite=!0,this.type="Sprite",io===void 0){io=new wa;const i=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),r=new fw(i,5);io.setIndex([0,1,2,0,2,3]),io.setAttribute("position",new Uc(r,3,0,!1)),io.setAttribute("uv",new Uc(r,2,3,!1))}this.geometry=io,this.material=e!==void 0?e:new Rx,this.center=new Yt(.5,.5)}raycast(e,i){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ao.setFromMatrixScale(this.matrixWorld),wx.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),ro.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ao.multiplyScalar(-ro.z);const r=this.material.rotation;let l,c;r!==0&&(c=Math.cos(r),l=Math.sin(r));const d=this.center;xc(_c.set(-.5,-.5,0),ro,d,ao,l,c),xc(vl.set(.5,-.5,0),ro,d,ao,l,c),xc(yc.set(.5,.5,0),ro,d,ao,l,c),oy.set(0,0),Yd.set(1,0),ly.set(1,1);let h=e.ray.intersectTriangle(_c,vl,yc,!1,ml);if(h===null&&(xc(vl.set(-.5,.5,0),ro,d,ao,l,c),Yd.set(0,1),h=e.ray.intersectTriangle(_c,yc,vl,!1,ml),h===null))return;const p=e.ray.origin.distanceTo(ml);p<e.near||p>e.far||i.push({distance:p,point:ml.clone(),uv:Si.getInterpolation(ml,_c,vl,yc,oy,Yd,ly,new Yt),face:null,object:this})}copy(e,i){return super.copy(e,i),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}}function xc(o,e,i,r,l,c){so.subVectors(o,i).addScalar(.5).multiply(r),l!==void 0?(gl.x=c*so.x-l*so.y,gl.y=l*so.x+c*so.y):gl.copy(so),o.copy(e),o.x+=gl.x,o.y+=gl.y,o.applyMatrix4(wx)}class Rc extends On{constructor(e,i,r,l,c,d,h,p,g){super(e,i,r,l,c,d,h,p,g),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Al extends vo{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Te(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Te(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ax,this.normalScale=new Yt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}}class Cx extends Pn{constructor(e,i=1){super(),this.isLight=!0,this.type="Light",this.color=new Te(e),this.intensity=i}dispose(){}copy(e,i){return super.copy(e,i),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){const i=super.toJSON(e);return i.object.color=this.color.getHex(),i.object.intensity=this.intensity,this.groundColor!==void 0&&(i.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(i.object.distance=this.distance),this.angle!==void 0&&(i.object.angle=this.angle),this.decay!==void 0&&(i.object.decay=this.decay),this.penumbra!==void 0&&(i.object.penumbra=this.penumbra),this.shadow!==void 0&&(i.object.shadow=this.shadow.toJSON()),i}}const Zd=new on,uy=new Q,cy=new Q;class dw{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Yt(512,512),this.map=null,this.mapPass=null,this.matrix=new on,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new vp,this._frameExtents=new Yt(1,1),this._viewportCount=1,this._viewports=[new Ze(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){const i=this.camera,r=this.matrix;uy.setFromMatrixPosition(e.matrixWorld),i.position.copy(uy),cy.setFromMatrixPosition(e.target.matrixWorld),i.lookAt(cy),i.updateMatrixWorld(),Zd.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Zd),r.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),r.multiply(Zd)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}}const fy=new on,_l=new Q,Kd=new Q;class pw extends dw{constructor(){super(new oi(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Yt(4,2),this._viewportCount=6,this._viewports=[new Ze(2,1,1,1),new Ze(0,1,1,1),new Ze(3,1,1,1),new Ze(1,1,1,1),new Ze(3,0,1,1),new Ze(1,0,1,1)],this._cubeDirections=[new Q(1,0,0),new Q(-1,0,0),new Q(0,0,1),new Q(0,0,-1),new Q(0,1,0),new Q(0,-1,0)],this._cubeUps=[new Q(0,1,0),new Q(0,1,0),new Q(0,1,0),new Q(0,1,0),new Q(0,0,1),new Q(0,0,-1)]}updateMatrices(e,i=0){const r=this.camera,l=this.matrix,c=e.distance||r.far;c!==r.far&&(r.far=c,r.updateProjectionMatrix()),_l.setFromMatrixPosition(e.matrixWorld),r.position.copy(_l),Kd.copy(r.position),Kd.add(this._cubeDirections[i]),r.up.copy(this._cubeUps[i]),r.lookAt(Kd),r.updateMatrixWorld(),l.makeTranslation(-_l.x,-_l.y,-_l.z),fy.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),this._frustum.setFromProjectionMatrix(fy)}}class mw extends Cx{constructor(e,i,r=0,l=2){super(e,i),this.isPointLight=!0,this.type="PointLight",this.distance=r,this.decay=l,this.shadow=new pw}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,i){return super.copy(e,i),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}}class gw extends Cx{constructor(e,i){super(e,i),this.isAmbientLight=!0,this.type="AmbientLight"}}class Dx{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=hy(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const i=hy();e=(i-this.oldTime)/1e3,this.oldTime=i,this.elapsedTime+=e}return e}}function hy(){return(typeof performance>"u"?Date:performance).now()}class dy{constructor(e=1,i=0,r=0){return this.radius=e,this.phi=i,this.theta=r,this}set(e,i,r){return this.radius=e,this.phi=i,this.theta=r,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,i,r){return this.radius=Math.sqrt(e*e+i*i+r*r),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,r),this.phi=Math.acos(kn(i/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:pp}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=pp);function xp(o,e,i,r,l,c,d,h){const p=(D,K,R,U)=>[new Yt(D/d,1-U/h),new Yt(R/d,1-U/h),new Yt(R/d,1-K/h),new Yt(D/d,1-K/h)],g=p(e+c,i,e+r+c,i+c),v=p(e+r+c,i,e+r*2+c,i+c),m=p(e,i+c,e+c,i+c+l),y=p(e+c,i+c,e+r+c,i+c+l),M=p(e+r+c,i+c,e+r+c*2,i+l+c),b=p(e+r+c*2,i+c,e+r*2+c*2,i+l+c),T=o.attributes.uv,S=[M[3],M[2],M[0],M[1]],x=[m[3],m[2],m[0],m[1]],z=[g[3],g[2],g[0],g[1]],C=[v[0],v[1],v[3],v[2]],N=[y[3],y[2],y[0],y[1]],I=[b[3],b[2],b[0],b[1]],G=[];for(const D of[S,x,z,C,N,I])for(const K of D)G.push(K.x,K.y);T.set(new Float32Array(G)),T.needsUpdate=!0}function _i(o,e,i,r,l,c){xp(o,e,i,r,l,c,64,64)}function fp(o,e,i,r,l,c){xp(o,e,i,r,l,c,64,32)}class Gr extends Cn{constructor(e,i){super(),Object.defineProperty(this,"innerLayer",{enumerable:!0,configurable:!0,writable:!0,value:e}),Object.defineProperty(this,"outerLayer",{enumerable:!0,configurable:!0,writable:!0,value:i}),e.name="inner",i.name="outer"}}class vw extends Cn{constructor(){super(),Object.defineProperty(this,"head",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"body",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"rightArm",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"leftArm",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"rightLeg",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"leftLeg",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"modelListeners",{enumerable:!0,configurable:!0,writable:!0,value:[]}),Object.defineProperty(this,"slim",{enumerable:!0,configurable:!0,writable:!0,value:!1}),Object.defineProperty(this,"_map",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"layer1Material",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"layer1MaterialBiased",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"layer2Material",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"layer2MaterialBiased",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.layer1Material=new Al({side:Zi}),this.layer2Material=new Al({side:Mi,transparent:!0,alphaTest:1e-5}),this.layer1MaterialBiased=this.layer1Material.clone(),this.layer1MaterialBiased.polygonOffset=!0,this.layer1MaterialBiased.polygonOffsetFactor=1,this.layer1MaterialBiased.polygonOffsetUnits=1,this.layer2MaterialBiased=this.layer2Material.clone(),this.layer2MaterialBiased.polygonOffset=!0,this.layer2MaterialBiased.polygonOffsetFactor=1,this.layer2MaterialBiased.polygonOffsetUnits=1;const e=new sn(8,8,8);_i(e,0,0,8,8,8);const i=new Ve(e,this.layer1Material),r=new sn(9,9,9);_i(r,32,0,8,8,8);const l=new Ve(r,this.layer2Material);this.head=new Gr(i,l),this.head.name="head",this.head.add(i,l),i.position.y=4,l.position.y=4,this.add(this.head);const c=new sn(8,12,4);_i(c,16,16,8,12,4);const d=new Ve(c,this.layer1Material),h=new sn(8.5,12.5,4.5);_i(h,16,32,8,12,4);const p=new Ve(h,this.layer2Material);this.body=new Gr(d,p),this.body.name="body",this.body.add(d,p),this.body.position.y=-6,this.add(this.body);const g=new sn,v=new Ve(g,this.layer1MaterialBiased);this.modelListeners.push(()=>{v.scale.x=this.slim?3:4,v.scale.y=12,v.scale.z=4,_i(g,40,16,this.slim?3:4,12,4)});const m=new sn,y=new Ve(m,this.layer2MaterialBiased);this.modelListeners.push(()=>{y.scale.x=this.slim?3.5:4.5,y.scale.y=12.5,y.scale.z=4.5,_i(m,40,32,this.slim?3:4,12,4)});const M=new Cn;M.add(v,y),this.modelListeners.push(()=>{M.position.x=this.slim?-.5:-1}),M.position.y=-4,this.rightArm=new Gr(v,y),this.rightArm.name="rightArm",this.rightArm.add(M),this.rightArm.position.x=-5,this.rightArm.position.y=-2,this.add(this.rightArm);const b=new sn,T=new Ve(b,this.layer1MaterialBiased);this.modelListeners.push(()=>{T.scale.x=this.slim?3:4,T.scale.y=12,T.scale.z=4,_i(b,32,48,this.slim?3:4,12,4)});const S=new sn,x=new Ve(S,this.layer2MaterialBiased);this.modelListeners.push(()=>{x.scale.x=this.slim?3.5:4.5,x.scale.y=12.5,x.scale.z=4.5,_i(S,48,48,this.slim?3:4,12,4)});const z=new Cn;z.add(T,x),this.modelListeners.push(()=>{z.position.x=this.slim?.5:1}),z.position.y=-4,this.leftArm=new Gr(T,x),this.leftArm.name="leftArm",this.leftArm.add(z),this.leftArm.position.x=5,this.leftArm.position.y=-2,this.add(this.leftArm);const C=new sn(4,12,4);_i(C,0,16,4,12,4);const N=new Ve(C,this.layer1MaterialBiased),I=new sn(4.5,12.5,4.5);_i(I,0,32,4,12,4);const G=new Ve(I,this.layer2MaterialBiased),D=new Cn;D.add(N,G),D.position.y=-6,this.rightLeg=new Gr(N,G),this.rightLeg.name="rightLeg",this.rightLeg.add(D),this.rightLeg.position.x=-1.9,this.rightLeg.position.y=-12,this.rightLeg.position.z=-.1,this.add(this.rightLeg);const K=new sn(4,12,4);_i(K,16,48,4,12,4);const R=new Ve(K,this.layer1MaterialBiased),U=new sn(4.5,12.5,4.5);_i(U,0,48,4,12,4);const ct=new Ve(U,this.layer2MaterialBiased),vt=new Cn;vt.add(R,ct),vt.position.y=-6,this.leftLeg=new Gr(R,ct),this.leftLeg.name="leftLeg",this.leftLeg.add(vt),this.leftLeg.position.x=1.9,this.leftLeg.position.y=-12,this.leftLeg.position.z=-.1,this.add(this.leftLeg),this.modelType="default"}get map(){return this._map}set map(e){this._map=e,this.layer1Material.map=e,this.layer1Material.needsUpdate=!0,this.layer1MaterialBiased.map=e,this.layer1MaterialBiased.needsUpdate=!0,this.layer2Material.map=e,this.layer2Material.needsUpdate=!0,this.layer2MaterialBiased.map=e,this.layer2MaterialBiased.needsUpdate=!0}get modelType(){return this.slim?"slim":"default"}set modelType(e){this.slim=e==="slim",this.modelListeners.forEach(i=>i())}getBodyParts(){return this.children.filter(e=>e instanceof Gr)}setInnerLayerVisible(e){this.getBodyParts().forEach(i=>i.innerLayer.visible=e)}setOuterLayerVisible(e){this.getBodyParts().forEach(i=>i.outerLayer.visible=e)}resetJoints(){this.head.rotation.set(0,0,0),this.leftArm.rotation.set(0,0,0),this.rightArm.rotation.set(0,0,0),this.leftLeg.rotation.set(0,0,0),this.rightLeg.rotation.set(0,0,0),this.body.rotation.set(0,0,0),this.head.position.y=0,this.body.position.y=-6,this.body.position.z=0,this.rightArm.position.x=-5,this.rightArm.position.y=-2,this.rightArm.position.z=0,this.leftArm.position.x=5,this.leftArm.position.y=-2,this.leftArm.position.z=0,this.rightLeg.position.x=-1.9,this.rightLeg.position.y=-12,this.rightLeg.position.z=-.1,this.leftLeg.position.x=1.9,this.leftLeg.position.y=-12,this.leftLeg.position.z=-.1}}class _w extends Cn{constructor(){super(),Object.defineProperty(this,"cape",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"material",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.material=new Al({side:Mi,transparent:!0,alphaTest:1e-5});const e=new sn(10,16,1);fp(e,0,0,10,16,1),this.cape=new Ve(e,this.material),this.cape.position.y=-8,this.cape.position.z=.5,this.add(this.cape)}get map(){return this.material.map}set map(e){this.material.map=e,this.material.needsUpdate=!0}}class yw extends Cn{constructor(){super(),Object.defineProperty(this,"leftWing",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"rightWing",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"material",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.material=new Al({side:Mi,transparent:!0,alphaTest:1e-5});const e=new sn(12,22,4);fp(e,22,0,10,20,2);const i=new Ve(e,this.material);i.position.x=-5,i.position.y=-10,i.position.z=-1,this.leftWing=new Cn,this.leftWing.add(i),this.add(this.leftWing);const r=new sn(12,22,4);fp(r,22,0,10,20,2);const l=new Ve(r,this.material);l.scale.x=-1,l.position.x=5,l.position.y=-10,l.position.z=-1,this.rightWing=new Cn,this.rightWing.add(l),this.add(this.rightWing),this.leftWing.position.x=5,this.leftWing.rotation.x=.2617994,this.resetJoints()}resetJoints(){this.leftWing.rotation.y=.01,this.leftWing.rotation.z=.2617994,this.updateRightWing()}updateRightWing(){this.rightWing.position.x=-this.leftWing.position.x,this.rightWing.position.y=this.leftWing.position.y,this.rightWing.rotation.x=this.leftWing.rotation.x,this.rightWing.rotation.y=-this.leftWing.rotation.y,this.rightWing.rotation.z=-this.leftWing.rotation.z}get map(){return this.material.map}set map(e){this.material.map=e,this.material.needsUpdate=!0}}class xw extends Cn{constructor(){super(),Object.defineProperty(this,"rightEar",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"leftEar",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"material",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.material=new Al({side:Zi});const e=new sn(8,8,4/3);xp(e,0,0,6,6,1,14,7),this.rightEar=new Ve(e,this.material),this.rightEar.name="rightEar",this.rightEar.position.x=-6,this.add(this.rightEar),this.leftEar=new Ve(e,this.material),this.leftEar.name="leftEar",this.leftEar.position.x=6,this.add(this.leftEar)}get map(){return this.material.map}set map(e){this.material.map=e,this.material.needsUpdate=!0}}const py=10.8*Math.PI/180;class Sw extends Cn{constructor(){super(),Object.defineProperty(this,"skin",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"cape",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"elytra",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"ears",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.skin=new vw,this.skin.name="skin",this.skin.position.y=8,this.add(this.skin),this.cape=new _w,this.cape.name="cape",this.cape.position.y=8,this.cape.position.z=-2,this.cape.rotation.x=py,this.cape.rotation.y=Math.PI,this.add(this.cape),this.elytra=new yw,this.elytra.name="elytra",this.elytra.position.y=8,this.elytra.position.z=-2,this.elytra.visible=!1,this.add(this.elytra),this.ears=new xw,this.ears.name="ears",this.ears.position.y=10,this.ears.position.z=2/3,this.ears.visible=!1,this.skin.head.add(this.ears)}get backEquipment(){return this.cape.visible?"cape":this.elytra.visible?"elytra":null}set backEquipment(e){this.cape.visible=e==="cape",this.elytra.visible=e==="elytra"}resetJoints(){this.skin.resetJoints(),this.cape.rotation.x=py,this.cape.position.y=8,this.cape.position.z=-2,this.elytra.position.y=8,this.elytra.position.z=-2,this.elytra.rotation.x=0,this.elytra.resetJoints()}}function Sc(o){return o instanceof HTMLImageElement||o instanceof HTMLVideoElement||o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap||typeof OffscreenCanvas<"u"&&o instanceof OffscreenCanvas}function hp(o,e,i,r,l){const c=o.getImageData(e,i,r,l);for(let d=0;d<r;d++)for(let h=0;h<l;h++){const p=(d+h*r)*4;if(c.data[p+3]!==255)return!0}return!1}function Bc(o){return o/64}function my(o,e,i){if(i){if(hp(o,0,0,e,e))return}else if(hp(o,0,0,e,e/2))return;const r=Bc(e),l=(c,d,h,p)=>o.clearRect(c*r,d*r,h*r,p*r);l(40,0,8,8),l(48,0,8,8),l(32,8,8,8),l(40,8,8,8),l(48,8,8,8),l(56,8,8,8),i&&(l(4,32,4,4),l(8,32,4,4),l(0,36,4,12),l(4,36,4,12),l(8,36,4,12),l(12,36,4,12),l(20,32,8,4),l(28,32,8,4),l(16,36,4,12),l(20,36,8,12),l(28,36,4,12),l(32,36,8,12),l(44,32,4,4),l(48,32,4,4),l(40,36,4,12),l(44,36,4,12),l(48,36,4,12),l(52,36,12,12),l(4,48,4,4),l(8,48,4,4),l(0,52,4,12),l(4,52,4,12),l(8,52,4,12),l(12,52,4,12),l(52,48,4,4),l(56,48,4,4),l(48,52,4,12),l(52,52,4,12),l(56,52,4,12),l(60,52,4,12))}function Mw(o,e){o.save(),o.scale(-1,1);const i=Bc(e),r=(l,c,d,h,p,g)=>o.drawImage(o.canvas,l*i,c*i,d*i,h*i,-p*i,g*i,-d*i,h*i);r(4,16,4,4,20,48),r(8,16,4,4,24,48),r(0,20,4,12,24,52),r(4,20,4,12,20,52),r(8,20,4,12,16,52),r(12,20,4,12,28,52),r(44,16,4,4,36,48),r(48,16,4,4,40,48),r(40,20,4,12,40,52),r(44,20,4,12,36,52),r(48,20,4,12,32,52),r(52,20,4,12,44,52),o.restore()}function Ew(o,e){let i=!1;if(e.width!==e.height)if(e.width===2*e.height)i=!0;else throw new Error(`Bad skin size: ${e.width}x${e.height}`);const r=o.getContext("2d",{willReadFrequently:!0});if(i){const l=e.width;o.width=l,o.height=l,r.clearRect(0,0,l,l),r.drawImage(e,0,0,l,l/2),Mw(r,l),my(r,o.width,!1)}else o.width=e.width,o.height=e.height,r.clearRect(0,0,e.width,e.height),r.drawImage(e,0,0,o.width,o.height),my(r,o.width,!0)}function bw(o){if(o.width===2*o.height)return o.width/64;if(o.width*17===o.height*22)return o.width/22;if(o.width*11===o.height*23)return o.width/46;throw new Error(`Bad cape size: ${o.width}x${o.height}`)}function Tw(o,e){const i=bw(e);o.width=64*i,o.height=32*i;const r=o.getContext("2d",{willReadFrequently:!0});r.clearRect(0,0,o.width,o.height),r.drawImage(e,0,0,e.width,e.height)}function Aw(o,e,i,r,l){const c=o.getImageData(e,i,r,l);for(let d=0;d<r;d++)for(let h=0;h<l;h++){const p=(d+h*r)*4;if(!(c.data[p+0]===0&&c.data[p+1]===0&&c.data[p+2]===0&&c.data[p+3]===255))return!1}return!0}function Rw(o,e,i,r,l){const c=o.getImageData(e,i,r,l);for(let d=0;d<r;d++)for(let h=0;h<l;h++){const p=(d+h*r)*4;if(!(c.data[p+0]===255&&c.data[p+1]===255&&c.data[p+2]===255&&c.data[p+3]===255))return!1}return!0}function ww(o){const e=Bc(o.width),i=o.getContext("2d",{willReadFrequently:!0}),r=(h,p,g,v)=>hp(i,h*e,p*e,g*e,v*e),l=(h,p,g,v)=>Aw(i,h*e,p*e,g*e,v*e),c=(h,p,g,v)=>Rw(i,h*e,p*e,g*e,v*e);return r(50,16,2,4)||r(54,20,2,12)||r(42,48,2,4)||r(46,52,2,12)||l(50,16,2,4)&&l(54,20,2,12)&&l(42,48,2,4)&&l(46,52,2,12)||c(50,16,2,4)&&c(54,20,2,12)&&c(42,48,2,4)&&c(46,52,2,12)?"slim":"default"}function Cw(o){if(o.width===o.height*2&&o.height%7===0)return o.height/7;throw new Error(`Bad ears size: ${o.width}x${o.height}`)}function Dw(o,e){const i=Cw(e);o.width=14*i,o.height=7*i;const r=o.getContext("2d",{willReadFrequently:!0});r.clearRect(0,0,o.width,o.height),r.drawImage(e,0,0,e.width,e.height)}function gy(o,e){if(e.width!==e.height&&e.width!==2*e.height)throw new Error(`Bad skin size: ${e.width}x${e.height}`);const i=Bc(e.width),r=14*i,l=7*i;o.width=r,o.height=l;const c=o.getContext("2d",{willReadFrequently:!0});c.clearRect(0,0,r,l),c.drawImage(e,24*i,0,r,l,0,0,r,l)}async function Mc(o){const e=document.createElement("img");return new Promise((i,r)=>{e.onload=()=>i(e),e.onerror=r,e.crossOrigin="anonymous",typeof o=="string"?e.src=o:(o.crossOrigin!==void 0&&(e.crossOrigin=o.crossOrigin),o.referrerPolicy!==void 0&&(e.referrerPolicy=o.referrerPolicy),e.src=o.src)})}const vy={type:"change"},Qd={type:"start"},_y={type:"end"},Ec=new ux,yy=new or,Lw=Math.cos(70*nT.DEG2RAD);class Uw extends Kr{constructor(e,i){super(),this.object=e,this.domElement=i,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new Q,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Fs.ROTATE,MIDDLE:Fs.DOLLY,RIGHT:Fs.PAN},this.touches={ONE:Hs.ROTATE,TWO:Hs.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return h.phi},this.getAzimuthalAngle=function(){return h.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(B){B.addEventListener("keydown",A),this._domElementKeyEvents=B},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",A),this._domElementKeyEvents=null},this.saveState=function(){r.target0.copy(r.target),r.position0.copy(r.object.position),r.zoom0=r.object.zoom},this.reset=function(){r.target.copy(r.target0),r.object.position.copy(r.position0),r.object.zoom=r.zoom0,r.object.updateProjectionMatrix(),r.dispatchEvent(vy),r.update(),c=l.NONE},this.update=(function(){const B=new Q,Mt=new Zr().setFromUnitVectors(e.up,new Q(0,1,0)),Bt=Mt.clone().invert(),Nt=new Q,It=new Zr,ae=new Q,ve=2*Math.PI;return function(Ft=null){const dt=r.object.position;B.copy(dt).sub(r.target),B.applyQuaternion(Mt),h.setFromVector3(B),r.autoRotate&&c===l.NONE&&ct(R(Ft)),r.enableDamping?(h.theta+=p.theta*r.dampingFactor,h.phi+=p.phi*r.dampingFactor):(h.theta+=p.theta,h.phi+=p.phi);let Rt=r.minAzimuthAngle,Ut=r.maxAzimuthAngle;isFinite(Rt)&&isFinite(Ut)&&(Rt<-Math.PI?Rt+=ve:Rt>Math.PI&&(Rt-=ve),Ut<-Math.PI?Ut+=ve:Ut>Math.PI&&(Ut-=ve),Rt<=Ut?h.theta=Math.max(Rt,Math.min(Ut,h.theta)):h.theta=h.theta>(Rt+Ut)/2?Math.max(Rt,h.theta):Math.min(Ut,h.theta)),h.phi=Math.max(r.minPolarAngle,Math.min(r.maxPolarAngle,h.phi)),h.makeSafe(),r.enableDamping===!0?r.target.addScaledVector(v,r.dampingFactor):r.target.add(v),r.zoomToCursor&&G||r.object.isOrthographicCamera?h.radius=pt(h.radius):h.radius=pt(h.radius*g),B.setFromSpherical(h),B.applyQuaternion(Bt),dt.copy(r.target).add(B),r.object.lookAt(r.target),r.enableDamping===!0?(p.theta*=1-r.dampingFactor,p.phi*=1-r.dampingFactor,v.multiplyScalar(1-r.dampingFactor)):(p.set(0,0,0),v.set(0,0,0));let de=!1;if(r.zoomToCursor&&G){let Ee=null;if(r.object.isPerspectiveCamera){const Pe=B.length();Ee=pt(Pe*g);const zn=Pe-Ee;r.object.position.addScaledVector(N,zn),r.object.updateMatrixWorld()}else if(r.object.isOrthographicCamera){const Pe=new Q(I.x,I.y,0);Pe.unproject(r.object),r.object.zoom=Math.max(r.minZoom,Math.min(r.maxZoom,r.object.zoom/g)),r.object.updateProjectionMatrix(),de=!0;const zn=new Q(I.x,I.y,0);zn.unproject(r.object),r.object.position.sub(zn).add(Pe),r.object.updateMatrixWorld(),Ee=B.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),r.zoomToCursor=!1;Ee!==null&&(this.screenSpacePanning?r.target.set(0,0,-1).transformDirection(r.object.matrix).multiplyScalar(Ee).add(r.object.position):(Ec.origin.copy(r.object.position),Ec.direction.set(0,0,-1).transformDirection(r.object.matrix),Math.abs(r.object.up.dot(Ec.direction))<Lw?e.lookAt(r.target):(yy.setFromNormalAndCoplanarPoint(r.object.up,r.target),Ec.intersectPlane(yy,r.target))))}else r.object.isOrthographicCamera&&(r.object.zoom=Math.max(r.minZoom,Math.min(r.maxZoom,r.object.zoom/g)),r.object.updateProjectionMatrix(),de=!0);return g=1,G=!1,de||Nt.distanceToSquared(r.object.position)>d||8*(1-It.dot(r.object.quaternion))>d||ae.distanceToSquared(r.target)>0?(r.dispatchEvent(vy),Nt.copy(r.object.position),It.copy(r.object.quaternion),ae.copy(r.target),de=!1,!0):!1}})(),this.dispose=function(){r.domElement.removeEventListener("contextmenu",At),r.domElement.removeEventListener("pointerdown",kt),r.domElement.removeEventListener("pointercancel",he),r.domElement.removeEventListener("wheel",O),r.domElement.removeEventListener("pointermove",Qt),r.domElement.removeEventListener("pointerup",he),r._domElementKeyEvents!==null&&(r._domElementKeyEvents.removeEventListener("keydown",A),r._domElementKeyEvents=null)};const r=this,l={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6};let c=l.NONE;const d=1e-6,h=new dy,p=new dy;let g=1;const v=new Q,m=new Yt,y=new Yt,M=new Yt,b=new Yt,T=new Yt,S=new Yt,x=new Yt,z=new Yt,C=new Yt,N=new Q,I=new Yt;let G=!1;const D=[],K={};function R(B){return B!==null?2*Math.PI/60*r.autoRotateSpeed*B:2*Math.PI/60/60*r.autoRotateSpeed}function U(){return Math.pow(.95,r.zoomSpeed)}function ct(B){p.theta-=B}function vt(B){p.phi-=B}const et=(function(){const B=new Q;return function(Bt,Nt){B.setFromMatrixColumn(Nt,0),B.multiplyScalar(-Bt),v.add(B)}})(),st=(function(){const B=new Q;return function(Bt,Nt){r.screenSpacePanning===!0?B.setFromMatrixColumn(Nt,1):(B.setFromMatrixColumn(Nt,0),B.crossVectors(r.object.up,B)),B.multiplyScalar(Bt),v.add(B)}})(),it=(function(){const B=new Q;return function(Bt,Nt){const It=r.domElement;if(r.object.isPerspectiveCamera){const ae=r.object.position;B.copy(ae).sub(r.target);let ve=B.length();ve*=Math.tan(r.object.fov/2*Math.PI/180),et(2*Bt*ve/It.clientHeight,r.object.matrix),st(2*Nt*ve/It.clientHeight,r.object.matrix)}else r.object.isOrthographicCamera?(et(Bt*(r.object.right-r.object.left)/r.object.zoom/It.clientWidth,r.object.matrix),st(Nt*(r.object.top-r.object.bottom)/r.object.zoom/It.clientHeight,r.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),r.enablePan=!1)}})();function Z(B){r.object.isPerspectiveCamera||r.object.isOrthographicCamera?g/=B:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),r.enableZoom=!1)}function J(B){r.object.isPerspectiveCamera||r.object.isOrthographicCamera?g*=B:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),r.enableZoom=!1)}function tt(B){if(!r.zoomToCursor)return;G=!0;const Mt=r.domElement.getBoundingClientRect(),Bt=B.clientX-Mt.left,Nt=B.clientY-Mt.top,It=Mt.width,ae=Mt.height;I.x=Bt/It*2-1,I.y=-(Nt/ae)*2+1,N.set(I.x,I.y,1).unproject(r.object).sub(r.object.position).normalize()}function pt(B){return Math.max(r.minDistance,Math.min(r.maxDistance,B))}function ft(B){m.set(B.clientX,B.clientY)}function at(B){tt(B),x.set(B.clientX,B.clientY)}function F(B){b.set(B.clientX,B.clientY)}function Et(B){y.set(B.clientX,B.clientY),M.subVectors(y,m).multiplyScalar(r.rotateSpeed);const Mt=r.domElement;ct(2*Math.PI*M.x/Mt.clientHeight),vt(2*Math.PI*M.y/Mt.clientHeight),m.copy(y),r.update()}function w(B){z.set(B.clientX,B.clientY),C.subVectors(z,x),C.y>0?Z(U()):C.y<0&&J(U()),x.copy(z),r.update()}function X(B){T.set(B.clientX,B.clientY),S.subVectors(T,b).multiplyScalar(r.panSpeed),it(S.x,S.y),b.copy(T),r.update()}function St(B){tt(B),B.deltaY<0?J(U()):B.deltaY>0&&Z(U()),r.update()}function xt(B){let Mt=!1;switch(B.code){case r.keys.UP:B.ctrlKey||B.metaKey||B.shiftKey?vt(2*Math.PI*r.rotateSpeed/r.domElement.clientHeight):it(0,r.keyPanSpeed),Mt=!0;break;case r.keys.BOTTOM:B.ctrlKey||B.metaKey||B.shiftKey?vt(-2*Math.PI*r.rotateSpeed/r.domElement.clientHeight):it(0,-r.keyPanSpeed),Mt=!0;break;case r.keys.LEFT:B.ctrlKey||B.metaKey||B.shiftKey?ct(2*Math.PI*r.rotateSpeed/r.domElement.clientHeight):it(r.keyPanSpeed,0),Mt=!0;break;case r.keys.RIGHT:B.ctrlKey||B.metaKey||B.shiftKey?ct(-2*Math.PI*r.rotateSpeed/r.domElement.clientHeight):it(-r.keyPanSpeed,0),Mt=!0;break}Mt&&(B.preventDefault(),r.update())}function Lt(){if(D.length===1)m.set(D[0].pageX,D[0].pageY);else{const B=.5*(D[0].pageX+D[1].pageX),Mt=.5*(D[0].pageY+D[1].pageY);m.set(B,Mt)}}function Gt(){if(D.length===1)b.set(D[0].pageX,D[0].pageY);else{const B=.5*(D[0].pageX+D[1].pageX),Mt=.5*(D[0].pageY+D[1].pageY);b.set(B,Mt)}}function $t(){const B=D[0].pageX-D[1].pageX,Mt=D[0].pageY-D[1].pageY,Bt=Math.sqrt(B*B+Mt*Mt);x.set(0,Bt)}function bt(){r.enableZoom&&$t(),r.enablePan&&Gt()}function V(){r.enableZoom&&$t(),r.enableRotate&&Lt()}function Tt(B){if(D.length==1)y.set(B.pageX,B.pageY);else{const Bt=ht(B),Nt=.5*(B.pageX+Bt.x),It=.5*(B.pageY+Bt.y);y.set(Nt,It)}M.subVectors(y,m).multiplyScalar(r.rotateSpeed);const Mt=r.domElement;ct(2*Math.PI*M.x/Mt.clientHeight),vt(2*Math.PI*M.y/Mt.clientHeight),m.copy(y)}function zt(B){if(D.length===1)T.set(B.pageX,B.pageY);else{const Mt=ht(B),Bt=.5*(B.pageX+Mt.x),Nt=.5*(B.pageY+Mt.y);T.set(Bt,Nt)}S.subVectors(T,b).multiplyScalar(r.panSpeed),it(S.x,S.y),b.copy(T)}function Kt(B){const Mt=ht(B),Bt=B.pageX-Mt.x,Nt=B.pageY-Mt.y,It=Math.sqrt(Bt*Bt+Nt*Nt);z.set(0,It),C.set(0,Math.pow(z.y/x.y,r.zoomSpeed)),Z(C.y),x.copy(z)}function qt(B){r.enableZoom&&Kt(B),r.enablePan&&zt(B)}function se(B){r.enableZoom&&Kt(B),r.enableRotate&&Tt(B)}function kt(B){r.enabled!==!1&&(D.length===0&&(r.domElement.setPointerCapture(B.pointerId),r.domElement.addEventListener("pointermove",Qt),r.domElement.addEventListener("pointerup",he)),Ct(B),B.pointerType==="touch"?ut(B):Oe(B))}function Qt(B){r.enabled!==!1&&(B.pointerType==="touch"?wt(B):Ke(B))}function he(B){jt(B),D.length===0&&(r.domElement.releasePointerCapture(B.pointerId),r.domElement.removeEventListener("pointermove",Qt),r.domElement.removeEventListener("pointerup",he)),r.dispatchEvent(_y),c=l.NONE}function Oe(B){let Mt;switch(B.button){case 0:Mt=r.mouseButtons.LEFT;break;case 1:Mt=r.mouseButtons.MIDDLE;break;case 2:Mt=r.mouseButtons.RIGHT;break;default:Mt=-1}switch(Mt){case Fs.DOLLY:if(r.enableZoom===!1)return;at(B),c=l.DOLLY;break;case Fs.ROTATE:if(B.ctrlKey||B.metaKey||B.shiftKey){if(r.enablePan===!1)return;F(B),c=l.PAN}else{if(r.enableRotate===!1)return;ft(B),c=l.ROTATE}break;case Fs.PAN:if(B.ctrlKey||B.metaKey||B.shiftKey){if(r.enableRotate===!1)return;ft(B),c=l.ROTATE}else{if(r.enablePan===!1)return;F(B),c=l.PAN}break;default:c=l.NONE}c!==l.NONE&&r.dispatchEvent(Qd)}function Ke(B){switch(c){case l.ROTATE:if(r.enableRotate===!1)return;Et(B);break;case l.DOLLY:if(r.enableZoom===!1)return;w(B);break;case l.PAN:if(r.enablePan===!1)return;X(B);break}}function O(B){r.enabled===!1||r.enableZoom===!1||c!==l.NONE||(B.preventDefault(),r.dispatchEvent(Qd),St(B),r.dispatchEvent(_y))}function A(B){r.enabled===!1||r.enablePan===!1||xt(B)}function ut(B){switch(Dt(B),D.length){case 1:switch(r.touches.ONE){case Hs.ROTATE:if(r.enableRotate===!1)return;Lt(),c=l.TOUCH_ROTATE;break;case Hs.PAN:if(r.enablePan===!1)return;Gt(),c=l.TOUCH_PAN;break;default:c=l.NONE}break;case 2:switch(r.touches.TWO){case Hs.DOLLY_PAN:if(r.enableZoom===!1&&r.enablePan===!1)return;bt(),c=l.TOUCH_DOLLY_PAN;break;case Hs.DOLLY_ROTATE:if(r.enableZoom===!1&&r.enableRotate===!1)return;V(),c=l.TOUCH_DOLLY_ROTATE;break;default:c=l.NONE}break;default:c=l.NONE}c!==l.NONE&&r.dispatchEvent(Qd)}function wt(B){switch(Dt(B),c){case l.TOUCH_ROTATE:if(r.enableRotate===!1)return;Tt(B),r.update();break;case l.TOUCH_PAN:if(r.enablePan===!1)return;zt(B),r.update();break;case l.TOUCH_DOLLY_PAN:if(r.enableZoom===!1&&r.enablePan===!1)return;qt(B),r.update();break;case l.TOUCH_DOLLY_ROTATE:if(r.enableZoom===!1&&r.enableRotate===!1)return;se(B),r.update();break;default:c=l.NONE}}function At(B){r.enabled!==!1&&B.preventDefault()}function Ct(B){D.push(B)}function jt(B){delete K[B.pointerId];for(let Mt=0;Mt<D.length;Mt++)if(D[Mt].pointerId==B.pointerId){D.splice(Mt,1);return}}function Dt(B){let Mt=K[B.pointerId];Mt===void 0&&(Mt=new Yt,K[B.pointerId]=Mt),Mt.set(B.pageX,B.pageY)}function ht(B){const Mt=B.pointerId===D[0].pointerId?D[1]:D[0];return K[Mt.pointerId]}r.domElement.addEventListener("contextmenu",At),r.domElement.addEventListener("pointerdown",kt),r.domElement.addEventListener("pointercancel",he),r.domElement.addEventListener("wheel",O,{passive:!1}),this.update()}}const Nw={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class Fc{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Ow=new xx(-1,1,1,-1,0,1),Sp=new wa;Sp.setAttribute("position",new Ta([-1,3,0,-1,-1,0,3,-1,0],3));Sp.setAttribute("uv",new Ta([0,2,0,0,2,0],2));class Pw{constructor(e){this._mesh=new Ve(Sp,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Ow)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class Lx extends Fc{constructor(e,i){super(),this.textureID=i!==void 0?i:"tDiffuse",e instanceof Ra?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=gx.clone(e.uniforms),this.material=new Ra({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this.fsQuad=new Pw(this.material)}render(e,i,r){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=r.texture),this.fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this.fsQuad.render(e)):(e.setRenderTarget(i),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this.fsQuad.render(e))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class xy extends Fc{constructor(e,i){super(),this.scene=e,this.camera=i,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,i,r){const l=e.getContext(),c=e.state;c.buffers.color.setMask(!1),c.buffers.depth.setMask(!1),c.buffers.color.setLocked(!0),c.buffers.depth.setLocked(!0);let d,h;this.inverse?(d=0,h=1):(d=1,h=0),c.buffers.stencil.setTest(!0),c.buffers.stencil.setOp(l.REPLACE,l.REPLACE,l.REPLACE),c.buffers.stencil.setFunc(l.ALWAYS,d,4294967295),c.buffers.stencil.setClear(h),c.buffers.stencil.setLocked(!0),e.setRenderTarget(r),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),c.buffers.color.setLocked(!1),c.buffers.depth.setLocked(!1),c.buffers.color.setMask(!0),c.buffers.depth.setMask(!0),c.buffers.stencil.setLocked(!1),c.buffers.stencil.setFunc(l.EQUAL,1,4294967295),c.buffers.stencil.setOp(l.KEEP,l.KEEP,l.KEEP),c.buffers.stencil.setLocked(!0)}}class zw extends Fc{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class Iw{constructor(e,i){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),i===void 0){const r=e.getSize(new Yt);this._width=r.width,this._height=r.height,i=new Aa(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:po}),i.texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new Lx(Nw),this.copyPass.material.blending=ba,this.clock=new Dx}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,i){this.passes.splice(i,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const i=this.passes.indexOf(e);i!==-1&&this.passes.splice(i,1)}isLastEnabledPass(e){for(let i=e+1;i<this.passes.length;i++)if(this.passes[i].enabled)return!1;return!0}render(e){e===void 0&&(e=this.clock.getDelta());const i=this.renderer.getRenderTarget();let r=!1;for(let l=0,c=this.passes.length;l<c;l++){const d=this.passes[l];if(d.enabled!==!1){if(d.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(l),d.render(this.renderer,this.writeBuffer,this.readBuffer,e,r),d.needsSwap){if(r){const h=this.renderer.getContext(),p=this.renderer.state.buffers.stencil;p.setFunc(h.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),p.setFunc(h.EQUAL,1,4294967295)}this.swapBuffers()}xy!==void 0&&(d instanceof xy?r=!0:d instanceof zw&&(r=!1))}}this.renderer.setRenderTarget(i)}reset(e){if(e===void 0){const i=this.renderer.getSize(new Yt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,i){this._width=e,this._height=i;const r=this._width*this._pixelRatio,l=this._height*this._pixelRatio;this.renderTarget1.setSize(r,l),this.renderTarget2.setSize(r,l);for(let c=0;c<this.passes.length;c++)this.passes[c].setSize(r,l)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Bw extends Fc{constructor(e,i,r=null,l=null,c=null){super(),this.scene=e,this.camera=i,this.overrideMaterial=r,this.clearColor=l,this.clearAlpha=c,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Te}render(e,i,r){const l=e.autoClear;e.autoClear=!1;let c,d;this.overrideMaterial!==null&&(d=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor)),this.clearAlpha!==null&&(c=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:r),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(c),this.overrideMaterial!==null&&(this.scene.overrideMaterial=d),e.autoClear=l}}const Fw={uniforms:{tDiffuse:{value:null},resolution:{value:new Yt(1/1024,1/512)}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`
	precision highp float;

	uniform sampler2D tDiffuse;

	uniform vec2 resolution;

	varying vec2 vUv;

	// FXAA 3.11 implementation by NVIDIA, ported to WebGL by Agost Biro (biro@archilogic.com)

	//----------------------------------------------------------------------------------
	// File:        es3-keplerFXAAassetsshaders/FXAA_DefaultES.frag
	// SDK Version: v3.00
	// Email:       gameworks@nvidia.com
	// Site:        http://developer.nvidia.com/
	//
	// Copyright (c) 2014-2015, NVIDIA CORPORATION. All rights reserved.
	//
	// Redistribution and use in source and binary forms, with or without
	// modification, are permitted provided that the following conditions
	// are met:
	//  * Redistributions of source code must retain the above copyright
	//    notice, this list of conditions and the following disclaimer.
	//  * Redistributions in binary form must reproduce the above copyright
	//    notice, this list of conditions and the following disclaimer in the
	//    documentation and/or other materials provided with the distribution.
	//  * Neither the name of NVIDIA CORPORATION nor the names of its
	//    contributors may be used to endorse or promote products derived
	//    from this software without specific prior written permission.
	//
	// THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS ''AS IS'' AND ANY
	// EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
	// IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
	// PURPOSE ARE DISCLAIMED.  IN NO EVENT SHALL THE COPYRIGHT OWNER OR
	// CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL,
	// EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO,
	// PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR
	// PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY
	// OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
	// (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
	// OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
	//
	//----------------------------------------------------------------------------------

	#ifndef FXAA_DISCARD
			//
			// Only valid for PC OpenGL currently.
			// Probably will not work when FXAA_GREEN_AS_LUMA = 1.
			//
			// 1 = Use discard on pixels which don't need AA.
			//     For APIs which enable concurrent TEX+ROP from same surface.
			// 0 = Return unchanged color on pixels which don't need AA.
			//
			#define FXAA_DISCARD 0
	#endif

	/*--------------------------------------------------------------------------*/
	#define FxaaTexTop(t, p) texture2D(t, p, -100.0)
	#define FxaaTexOff(t, p, o, r) texture2D(t, p + (o * r), -100.0)
	/*--------------------------------------------------------------------------*/

	#define NUM_SAMPLES 5

	// assumes colors have premultipliedAlpha, so that the calculated color contrast is scaled by alpha
	float contrast( vec4 a, vec4 b ) {
			vec4 diff = abs( a - b );
			return max( max( max( diff.r, diff.g ), diff.b ), diff.a );
	}

	/*============================================================================

									FXAA3 QUALITY - PC

	============================================================================*/

	/*--------------------------------------------------------------------------*/
	vec4 FxaaPixelShader(
			vec2 posM,
			sampler2D tex,
			vec2 fxaaQualityRcpFrame,
			float fxaaQualityEdgeThreshold,
			float fxaaQualityinvEdgeThreshold
	) {
			vec4 rgbaM = FxaaTexTop(tex, posM);
			vec4 rgbaS = FxaaTexOff(tex, posM, vec2( 0.0, 1.0), fxaaQualityRcpFrame.xy);
			vec4 rgbaE = FxaaTexOff(tex, posM, vec2( 1.0, 0.0), fxaaQualityRcpFrame.xy);
			vec4 rgbaN = FxaaTexOff(tex, posM, vec2( 0.0,-1.0), fxaaQualityRcpFrame.xy);
			vec4 rgbaW = FxaaTexOff(tex, posM, vec2(-1.0, 0.0), fxaaQualityRcpFrame.xy);
			// . S .
			// W M E
			// . N .

			bool earlyExit = max( max( max(
					contrast( rgbaM, rgbaN ),
					contrast( rgbaM, rgbaS ) ),
					contrast( rgbaM, rgbaE ) ),
					contrast( rgbaM, rgbaW ) )
					< fxaaQualityEdgeThreshold;
			// . 0 .
			// 0 0 0
			// . 0 .

			#if (FXAA_DISCARD == 1)
					if(earlyExit) FxaaDiscard;
			#else
					if(earlyExit) return rgbaM;
			#endif

			float contrastN = contrast( rgbaM, rgbaN );
			float contrastS = contrast( rgbaM, rgbaS );
			float contrastE = contrast( rgbaM, rgbaE );
			float contrastW = contrast( rgbaM, rgbaW );

			float relativeVContrast = ( contrastN + contrastS ) - ( contrastE + contrastW );
			relativeVContrast *= fxaaQualityinvEdgeThreshold;

			bool horzSpan = relativeVContrast > 0.;
			// . 1 .
			// 0 0 0
			// . 1 .

			// 45 deg edge detection and corners of objects, aka V/H contrast is too similar
			if( abs( relativeVContrast ) < .3 ) {
					// locate the edge
					vec2 dirToEdge;
					dirToEdge.x = contrastE > contrastW ? 1. : -1.;
					dirToEdge.y = contrastS > contrastN ? 1. : -1.;
					// . 2 .      . 1 .
					// 1 0 2  ~=  0 0 1
					// . 1 .      . 0 .

					// tap 2 pixels and see which ones are "outside" the edge, to
					// determine if the edge is vertical or horizontal

					vec4 rgbaAlongH = FxaaTexOff(tex, posM, vec2( dirToEdge.x, -dirToEdge.y ), fxaaQualityRcpFrame.xy);
					float matchAlongH = contrast( rgbaM, rgbaAlongH );
					// . 1 .
					// 0 0 1
					// . 0 H

					vec4 rgbaAlongV = FxaaTexOff(tex, posM, vec2( -dirToEdge.x, dirToEdge.y ), fxaaQualityRcpFrame.xy);
					float matchAlongV = contrast( rgbaM, rgbaAlongV );
					// V 1 .
					// 0 0 1
					// . 0 .

					relativeVContrast = matchAlongV - matchAlongH;
					relativeVContrast *= fxaaQualityinvEdgeThreshold;

					if( abs( relativeVContrast ) < .3 ) { // 45 deg edge
							// 1 1 .
							// 0 0 1
							// . 0 1

							// do a simple blur
							return mix(
									rgbaM,
									(rgbaN + rgbaS + rgbaE + rgbaW) * .25,
									.4
							);
					}

					horzSpan = relativeVContrast > 0.;
			}

			if(!horzSpan) rgbaN = rgbaW;
			if(!horzSpan) rgbaS = rgbaE;
			// . 0 .      1
			// 1 0 1  ->  0
			// . 0 .      1

			bool pairN = contrast( rgbaM, rgbaN ) > contrast( rgbaM, rgbaS );
			if(!pairN) rgbaN = rgbaS;

			vec2 offNP;
			offNP.x = (!horzSpan) ? 0.0 : fxaaQualityRcpFrame.x;
			offNP.y = ( horzSpan) ? 0.0 : fxaaQualityRcpFrame.y;

			bool doneN = false;
			bool doneP = false;

			float nDist = 0.;
			float pDist = 0.;

			vec2 posN = posM;
			vec2 posP = posM;

			int iterationsUsed = 0;
			int iterationsUsedN = 0;
			int iterationsUsedP = 0;
			for( int i = 0; i < NUM_SAMPLES; i++ ) {
					iterationsUsed = i;

					float increment = float(i + 1);

					if(!doneN) {
							nDist += increment;
							posN = posM + offNP * nDist;
							vec4 rgbaEndN = FxaaTexTop(tex, posN.xy);
							doneN = contrast( rgbaEndN, rgbaM ) > contrast( rgbaEndN, rgbaN );
							iterationsUsedN = i;
					}

					if(!doneP) {
							pDist += increment;
							posP = posM - offNP * pDist;
							vec4 rgbaEndP = FxaaTexTop(tex, posP.xy);
							doneP = contrast( rgbaEndP, rgbaM ) > contrast( rgbaEndP, rgbaN );
							iterationsUsedP = i;
					}

					if(doneN || doneP) break;
			}


			if ( !doneP && !doneN ) return rgbaM; // failed to find end of edge

			float dist = min(
					doneN ? float( iterationsUsedN ) / float( NUM_SAMPLES - 1 ) : 1.,
					doneP ? float( iterationsUsedP ) / float( NUM_SAMPLES - 1 ) : 1.
			);

			// hacky way of reduces blurriness of mostly diagonal edges
			// but reduces AA quality
			dist = pow(dist, .5);

			dist = 1. - dist;

			return mix(
					rgbaM,
					rgbaN,
					dist * .5
			);
	}

	void main() {
			const float edgeDetectionQuality = .2;
			const float invEdgeDetectionQuality = 1. / edgeDetectionQuality;

			gl_FragColor = FxaaPixelShader(
					vUv,
					tDiffuse,
					resolution,
					edgeDetectionQuality, // [0,1] contrast needed, otherwise early discard
					invEdgeDetectionQuality
			);

	}
	`};class Hw extends hw{constructor(e="",i={}){const r=new Rx({transparent:!0,alphaTest:1e-5});super(r),Object.defineProperty(this,"painted",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"text",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"font",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"margin",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"textStyle",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"backgroundStyle",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"height",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"textMaterial",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.textMaterial=r,this.text=e,this.font=i.font===void 0?"48px Minecraft":i.font,this.margin=i.margin===void 0?[5,10,5,10]:i.margin,this.textStyle=i.textStyle===void 0?"white":i.textStyle,this.backgroundStyle=i.backgroundStyle===void 0?"rgba(0,0,0,.25)":i.backgroundStyle,this.height=i.height===void 0?4:i.height,(i.repaintAfterLoaded===void 0?!0:i.repaintAfterLoaded)&&!document.fonts.check(this.font,this.text)?(this.paint(),this.painted=this.loadAndPaint()):(this.paint(),this.painted=Promise.resolve())}async loadAndPaint(){await document.fonts.load(this.font,this.text),this.paint()}paint(){const e=document.createElement("canvas");let i=e.getContext("2d");i.font=this.font;const r=i.measureText(this.text);e.width=this.margin[3]+r.actualBoundingBoxLeft+r.actualBoundingBoxRight+this.margin[1],e.height=this.margin[0]+r.actualBoundingBoxAscent+r.actualBoundingBoxDescent+this.margin[2],i=e.getContext("2d"),i.font=this.font,i.fillStyle=this.backgroundStyle,i.fillRect(0,0,e.width,e.height),i.fillStyle=this.textStyle,i.fillText(this.text,this.margin[3]+r.actualBoundingBoxLeft,this.margin[0]+r.actualBoundingBoxAscent);const l=new Rc(e);l.magFilter=$e,l.minFilter=$e,this.textMaterial.map=l,this.textMaterial.needsUpdate=!0,this.scale.x=e.width/e.height*this.height,this.scale.y=this.height}}class Gw{constructor(e={}){Object.defineProperty(this,"canvas",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"scene",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"camera",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"renderer",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"controls",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"playerObject",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"playerWrapper",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"globalLight",{enumerable:!0,configurable:!0,writable:!0,value:new gw(16777215,3)}),Object.defineProperty(this,"cameraLight",{enumerable:!0,configurable:!0,writable:!0,value:new mw(16777215,.6)}),Object.defineProperty(this,"composer",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"renderPass",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"fxaaPass",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"skinCanvas",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"capeCanvas",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"earsCanvas",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"skinTexture",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"capeTexture",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"earsTexture",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"backgroundTexture",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"_disposed",{enumerable:!0,configurable:!0,writable:!0,value:!1}),Object.defineProperty(this,"_renderPaused",{enumerable:!0,configurable:!0,writable:!0,value:!1}),Object.defineProperty(this,"_zoom",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"isUserRotating",{enumerable:!0,configurable:!0,writable:!0,value:!1}),Object.defineProperty(this,"autoRotate",{enumerable:!0,configurable:!0,writable:!0,value:!1}),Object.defineProperty(this,"autoRotateSpeed",{enumerable:!0,configurable:!0,writable:!0,value:1}),Object.defineProperty(this,"_animation",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"clock",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"animationID",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"onContextLost",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"onContextRestored",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"_pixelRatio",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"devicePixelRatioQuery",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"onDevicePixelRatioChange",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"_nameTag",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"nameTagYOffset",{enumerable:!0,configurable:!0,writable:!0,value:20}),this.canvas=e.canvas===void 0?document.createElement("canvas"):e.canvas,this.skinCanvas=document.createElement("canvas"),this.capeCanvas=document.createElement("canvas"),this.earsCanvas=document.createElement("canvas"),this.scene=new cw,this.camera=new oi,this.camera.add(this.cameraLight),this.scene.add(this.camera),this.scene.add(this.globalLight),yi.enabled=!1,this.renderer=new Ax({canvas:this.canvas,preserveDrawingBuffer:e.preserveDrawingBuffer===!0}),this.onDevicePixelRatioChange=()=>{this.renderer.setPixelRatio(window.devicePixelRatio),this.updateComposerSize(),this._pixelRatio==="match-device"&&(this.devicePixelRatioQuery=matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`),this.devicePixelRatioQuery.addEventListener("change",this.onDevicePixelRatioChange,{once:!0}))},e.pixelRatio===void 0||e.pixelRatio==="match-device"?(this._pixelRatio="match-device",this.devicePixelRatioQuery=matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`),this.devicePixelRatioQuery.addEventListener("change",this.onDevicePixelRatioChange,{once:!0}),this.renderer.setPixelRatio(window.devicePixelRatio)):(this._pixelRatio=e.pixelRatio,this.devicePixelRatioQuery=null,this.renderer.setPixelRatio(e.pixelRatio)),this.renderer.setClearColor(0,0);let i;this.renderer.capabilities.isWebGL2&&(i=new Aa(0,0,{depthTexture:new Tx(0,0,Ma)})),this.composer=new Iw(this.renderer,i),this.renderPass=new Bw(this.scene,this.camera),this.fxaaPass=new Lx(Fw),this.composer.addPass(this.renderPass),this.composer.addPass(this.fxaaPass),this.playerObject=new Sw,this.playerObject.name="player",this.playerObject.skin.visible=!1,this.playerObject.cape.visible=!1,this.playerWrapper=new Cn,this.playerWrapper.add(this.playerObject),this.scene.add(this.playerWrapper),this.controls=new Uw(this.camera,this.canvas),this.controls.enablePan=!1,this.controls.minDistance=10,this.controls.maxDistance=256,e.enableControls===!1&&(this.controls.enabled=!1),e.skin!==void 0&&this.loadSkin(e.skin,{model:e.model,ears:e.ears==="current-skin"}),e.cape!==void 0&&this.loadCape(e.cape),e.ears!==void 0&&e.ears!=="current-skin"&&this.loadEars(e.ears.source,{textureType:e.ears.textureType}),e.width!==void 0&&(this.width=e.width),e.height!==void 0&&(this.height=e.height),e.background!==void 0&&(this.background=e.background),e.panorama!==void 0&&this.loadPanorama(e.panorama),e.nameTag!==void 0&&(this.nameTag=e.nameTag),this.camera.position.z=1,this._zoom=e.zoom===void 0?.9:e.zoom,this.fov=e.fov===void 0?50:e.fov,this._animation=e.animation===void 0?null:e.animation,this.clock=new Dx,e.renderPaused===!0?(this._renderPaused=!0,this.animationID=null):this.animationID=window.requestAnimationFrame(()=>this.draw()),this.onContextLost=r=>{r.preventDefault(),this.animationID!==null&&(window.cancelAnimationFrame(this.animationID),this.animationID=null)},this.onContextRestored=()=>{this.renderer.setClearColor(0,0),!this._renderPaused&&!this._disposed&&this.animationID===null&&(this.animationID=window.requestAnimationFrame(()=>this.draw()))},this.canvas.addEventListener("webglcontextlost",this.onContextLost,!1),this.canvas.addEventListener("webglcontextrestored",this.onContextRestored,!1),this.canvas.addEventListener("mousedown",()=>{this.isUserRotating=!0},!1),this.canvas.addEventListener("mouseup",()=>{this.isUserRotating=!1},!1),this.canvas.addEventListener("touchmove",r=>{r.touches.length===1?this.isUserRotating=!0:this.isUserRotating=!1},!1),this.canvas.addEventListener("touchend",()=>{this.isUserRotating=!1},!1)}updateComposerSize(){this.composer.setSize(this.width,this.height);const e=this.renderer.getPixelRatio();this.composer.setPixelRatio(e),this.fxaaPass.material.uniforms.resolution.value.x=1/(this.width*e),this.fxaaPass.material.uniforms.resolution.value.y=1/(this.height*e)}recreateSkinTexture(){this.skinTexture!==null&&this.skinTexture.dispose(),this.skinTexture=new Rc(this.skinCanvas),this.skinTexture.magFilter=$e,this.skinTexture.minFilter=$e,this.playerObject.skin.map=this.skinTexture}recreateCapeTexture(){this.capeTexture!==null&&this.capeTexture.dispose(),this.capeTexture=new Rc(this.capeCanvas),this.capeTexture.magFilter=$e,this.capeTexture.minFilter=$e,this.playerObject.cape.map=this.capeTexture,this.playerObject.elytra.map=this.capeTexture}recreateEarsTexture(){this.earsTexture!==null&&this.earsTexture.dispose(),this.earsTexture=new Rc(this.earsCanvas),this.earsTexture.magFilter=$e,this.earsTexture.minFilter=$e,this.playerObject.ears.map=this.earsTexture}loadSkin(e,i={}){if(e===null)this.resetSkin();else if(Sc(e))Ew(this.skinCanvas,e),this.recreateSkinTexture(),i.model===void 0||i.model==="auto-detect"?this.playerObject.skin.modelType=ww(this.skinCanvas):this.playerObject.skin.modelType=i.model,i.makeVisible!==!1&&(this.playerObject.skin.visible=!0),(i.ears===!0||i.ears=="load-only")&&(gy(this.earsCanvas,e),this.recreateEarsTexture(),i.ears===!0&&(this.playerObject.ears.visible=!0,this._nameTag&&(this.nameTagYOffset=25,this._nameTag.position.y=this.nameTagYOffset)));else return Mc(e).then(r=>this.loadSkin(r,i))}resetSkin(){this.playerObject.skin.visible=!1,this.playerObject.skin.map=null,this.skinTexture!==null&&(this.skinTexture.dispose(),this.skinTexture=null)}loadCape(e,i={}){if(e===null)this.resetCape();else if(Sc(e))Tw(this.capeCanvas,e),this.recreateCapeTexture(),i.makeVisible!==!1&&(this.playerObject.backEquipment=i.backEquipment===void 0?"cape":i.backEquipment);else return Mc(e).then(r=>this.loadCape(r,i))}resetCape(){this.playerObject.backEquipment=null,this.playerObject.cape.map=null,this.playerObject.elytra.map=null,this.capeTexture!==null&&(this.capeTexture.dispose(),this.capeTexture=null)}loadEars(e,i={}){if(e===null)this.resetEars();else if(Sc(e))i.textureType==="skin"?gy(this.earsCanvas,e):Dw(this.earsCanvas,e),this.recreateEarsTexture(),i.makeVisible!==!1&&(this.playerObject.ears.visible=!0,this._nameTag&&(this.nameTagYOffset=25,this._nameTag.position.y=this.nameTagYOffset));else return Mc(e).then(r=>this.loadEars(r,i))}resetEars(){this.playerObject.ears.visible=!1,this._nameTag&&(this.nameTagYOffset=20,this._nameTag.position.y=this.nameTagYOffset),this.playerObject.ears.map=null,this.earsTexture!==null&&(this.earsTexture.dispose(),this.earsTexture=null)}loadPanorama(e){return this.loadBackground(e,Cc)}loadBackground(e,i){if(Sc(e))this.backgroundTexture!==null&&this.backgroundTexture.dispose(),this.backgroundTexture=new On,this.backgroundTexture.image=e,i!==void 0&&(this.backgroundTexture.mapping=i),this.backgroundTexture.needsUpdate=!0,this.scene.background=this.backgroundTexture;else return Mc(e).then(r=>this.loadBackground(r,i))}draw(){const e=this.clock.getDelta();this._animation!==null&&(this._animation.update(this.playerObject,e),this._nameTag&&(this._nameTag.position.y=this.playerObject.skin.head.getWorldPosition(new Q).y+this.nameTagYOffset-8)),this.autoRotate&&(this.controls.enableRotate&&this.isUserRotating||(this.playerWrapper.rotation.y+=e*this.autoRotateSpeed)),this.controls.update(),this.render(),this.animationID=window.requestAnimationFrame(()=>this.draw())}render(){this.composer.render()}setSize(e,i){this.camera.aspect=e/i,this.camera.updateProjectionMatrix(),this.renderer.setSize(e,i),this.updateComposerSize()}dispose(){this._disposed=!0,this.canvas.removeEventListener("webglcontextlost",this.onContextLost,!1),this.canvas.removeEventListener("webglcontextrestored",this.onContextRestored,!1),this.devicePixelRatioQuery!==null&&(this.devicePixelRatioQuery.removeEventListener("change",this.onDevicePixelRatioChange),this.devicePixelRatioQuery=null),this.animationID!==null&&(window.cancelAnimationFrame(this.animationID),this.animationID=null),this.controls.dispose(),this.renderer.dispose(),this.resetSkin(),this.resetCape(),this.resetEars(),this.background=null,this.fxaaPass.fsQuad.dispose()}get disposed(){return this._disposed}get renderPaused(){return this._renderPaused}set renderPaused(e){this._renderPaused=e,this._renderPaused&&this.animationID!==null?(window.cancelAnimationFrame(this.animationID),this.animationID=null,this.clock.stop(),this.clock.autoStart=!0):!this._renderPaused&&!this._disposed&&!this.renderer.getContext().isContextLost()&&this.animationID==null&&(this.animationID=window.requestAnimationFrame(()=>this.draw()))}get width(){return this.renderer.getSize(new Yt).width}set width(e){this.setSize(e,this.height)}get height(){return this.renderer.getSize(new Yt).height}set height(e){this.setSize(this.width,e)}get background(){return this.scene.background}set background(e){e===null||e instanceof Te||e instanceof On?this.scene.background=e:this.scene.background=new Te(e),this.backgroundTexture!==null&&e!==this.backgroundTexture&&(this.backgroundTexture.dispose(),this.backgroundTexture=null)}adjustCameraDistance(){let e=4.5+16.5/Math.tan(this.fov/180*Math.PI/2)/this.zoom;e<10?e=10:e>256&&(e=256),this.camera.position.multiplyScalar(e/this.camera.position.length()),this.camera.updateProjectionMatrix()}resetCameraPose(){this.camera.position.set(0,0,1),this.camera.rotation.set(0,0,0),this.adjustCameraDistance()}get fov(){return this.camera.fov}set fov(e){this.camera.fov=e,this.adjustCameraDistance()}get zoom(){return this._zoom}set zoom(e){this._zoom=e,this.adjustCameraDistance()}get pixelRatio(){return this._pixelRatio}set pixelRatio(e){e==="match-device"?this._pixelRatio!=="match-device"&&(this._pixelRatio=e,this.onDevicePixelRatioChange()):(this._pixelRatio==="match-device"&&this.devicePixelRatioQuery!==null&&(this.devicePixelRatioQuery.removeEventListener("change",this.onDevicePixelRatioChange),this.devicePixelRatioQuery=null),this._pixelRatio=e,this.renderer.setPixelRatio(e),this.updateComposerSize())}get animation(){return this._animation}set animation(e){this._animation!==e&&(this.playerObject.resetJoints(),this.playerObject.position.set(0,0,0),this.playerObject.rotation.set(0,0,0),this._nameTag&&(this._nameTag.position.y=this.nameTagYOffset),this.clock.stop(),this.clock.autoStart=!0),e!==null&&(e.progress=0),this._animation=e}get nameTag(){return this._nameTag}set nameTag(e){this._nameTag!==null&&this.playerWrapper.remove(this._nameTag),e!==null&&(e instanceof Pn||(e=new Hw(e)),this.playerWrapper.add(e),this.nameTagYOffset=this.playerObject.ears.visible?25:20,e.position.y=this.nameTagYOffset),this._nameTag=e}}const El=()=>({image:"",x:0,y:0,scale:1,brightness:100,contrast:100,saturation:100,mirror:!1}),Nc=()=>({name:"Untitled cloak",width:1024,front:El(),back:El(),wing:El()});async function Vw(o,e){const i=async(d,h,p,g,v)=>{const m=await Rl(d),y=m.width/64,M=document.createElement("canvas");return M.width=g*y,M.height=v*y,M.getContext("2d").drawImage(m,h*y,p*y,g*y,v*y,0,0,M.width,M.height),{...El(),image:M.toDataURL("image/png")}},[r,l,c]=await Promise.all([i(o,1,1,10,16),i(o,12,1,10,16),i(e||o,22,0,24,22)]);return{front:r,back:l,wing:c,atlas:o,elytraAtlas:e||o}}const yl=new Map;function Rl(o){if(!yl.has(o)){const e=new Promise((i,r)=>{const l=new Image;l.onload=()=>i(l),l.onerror=()=>r(new Error("Could not read image")),l.src=o});yl.size>12&&yl.clear(),yl.set(o,e)}return yl.get(o)}function kw(o,e,i){o.beginPath();for(const[r,l,c,d]of Xy)o.rect((r-22)/24*e,l/22*i,c/24*e,d/22*i);o.clip()}async function wc(o,e,i=!1){const r=o.getContext("2d"),l=o.width,c=o.height;if(r.clearRect(0,0,l,c),!e.image)return;const d=await Rl(e.image);r.save(),i&&kw(r,l,c),r.filter=`brightness(${e.brightness}%) contrast(${e.contrast}%) saturate(${e.saturation}%)`;const h=Math.max(l/d.width,c/d.height)*e.scale;r.translate(l/2+e.x*l,c/2+e.y*c),r.scale(e.mirror?-1:1,1),r.drawImage(d,-d.width*h/2,-d.height*h/2,d.width*h,d.height*h),r.restore()}async function Mp(o,e=o.width){const i=()=>{const p=document.createElement("canvas");return p.width=e,p.height=e/2,p},r=i(),l=i(),c=r.getContext("2d"),d=l.getContext("2d"),h=e/64;if(o.atlas)c.drawImage(await Rl(o.atlas),0,0,e,e/2);else{const p=document.createElement("canvas");p.width=10*h,p.height=16*h,await wc(p,o.front),c.drawImage(p,h,h);const g=document.createElement("canvas");g.width=10*h,g.height=16*h,await wc(g,o.back.image?o.back:o.front),c.drawImage(g,12*h,h),c.drawImage(p,0,0,p.width,1,h,0,10*h,h),c.drawImage(p,0,p.height-1,p.width,1,11*h,0,10*h,h),c.drawImage(p,0,0,1,p.height,0,h,h,16*h),c.drawImage(p,p.width-1,0,1,p.height,11*h,h,h,16*h)}if(o.elytraAtlas)d.drawImage(await Rl(o.elytraAtlas),0,0,e,e/2);else{const p=document.createElement("canvas");p.width=24*h,p.height=22*h,await wc(p,o.wing.image?o.wing:o.front,!0),d.drawImage(p,22*h,0)}return{cape:r.toDataURL("image/png"),elytra:l.toDataURL("image/png")}}async function jw(o){if(o.size>40*1024*1024)throw new Error("Choose an image under 40 MB");if(!["image/png","image/jpeg","image/webp"].includes(o.type))throw new Error("Use PNG, JPEG or WebP");const e=await new Promise((c,d)=>{const h=new FileReader;h.onload=()=>c(String(h.result)),h.onerror=()=>d(new Error("Could not read image")),h.readAsDataURL(o)}),i=await Rl(e);if(i.width*i.height>64*1024*1024)throw new Error("Source image is too large");const r=Math.min(1,4096/Math.max(i.width,i.height)),l=document.createElement("canvas");return l.width=Math.round(i.width*r),l.height=Math.round(i.height*r),l.getContext("2d").drawImage(i,0,0,l.width,l.height),l.toDataURL("image/png")}async function Jd(o,e="current"){return new Promise((i,r)=>{const l=indexedDB.open("bloom-cape-studio",1);l.onupgradeneeded=()=>l.result.createObjectStore("draft"),l.onerror=()=>r(l.error),l.onsuccess=()=>{const c=l.result,d=c.transaction("draft",o?"readwrite":"readonly"),h=o?d.objectStore("draft").put(o,e):d.objectStore("draft").get(e);d.oncomplete=()=>{c.close(),i(o||h.result)},d.onerror=()=>{c.close(),r(d.error)}}})}function Xw({region:o,wing:e,label:i,onChange:r,onBegin:l,onEnd:c,onUpload:d}){const h=Pt.useRef(null),p=Pt.useRef(null),g=Pt.useRef(null),v=Pt.useRef(null);return Pt.useEffect(()=>{let m=!0;const y=document.createElement("canvas");return y.width=e?480:300,y.height=e?440:480,wc(y,o,e).then(()=>{if(m&&h.current){const M=h.current;M.getContext("2d").clearRect(0,0,M.width,M.height),M.getContext("2d").drawImage(y,0,0)}}),()=>{m=!1}},[o,e]),Pt.useEffect(()=>()=>{v.current&&clearTimeout(v.current)},[]),Pt.useEffect(()=>{const m=p.current,y=M=>M.preventDefault();return m==null||m.addEventListener("wheel",y,{passive:!1}),()=>m==null?void 0:m.removeEventListener("wheel",y)},[]),Y.jsxs("div",{className:`texture-frame ${e?"wing":"cape"}`,ref:p,tabIndex:0,role:"group","aria-label":`${i} image framing`,onKeyDown:m=>{["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(m.key)&&(m.preventDefault(),l(),r({...o,x:o.x+(m.key==="ArrowRight"?.01:m.key==="ArrowLeft"?-.01:0),y:o.y+(m.key==="ArrowDown"?.01:m.key==="ArrowUp"?-.01:0),scale:Math.max(.1,Math.min(12,o.scale*(m.key==="+"?1.1:m.key==="-"?.9:1)))}),c())},onWheel:m=>{o.image&&(v.current?clearTimeout(v.current):l(),r({...o,scale:Math.max(.1,Math.min(12,o.scale*Math.exp(-m.deltaY*.002)))}),v.current=setTimeout(()=>{v.current=null,c()},200))},onPointerDown:m=>{o.image&&(m.currentTarget.setPointerCapture(m.pointerId),l(),g.current={x:m.clientX,y:m.clientY,r:o,resize:m.target.dataset.handle})},onPointerMove:m=>{var S;const y=g.current,M=(S=p.current)==null?void 0:S.getBoundingClientRect();if(!y||!M)return;const b=m.clientX-y.x,T=m.clientY-y.y;r(y.resize?{...y.r,scale:Math.max(.1,Math.min(12,y.r.scale*Math.exp((b*(y.resize.includes("r")?1:-1)+T*(y.resize.includes("b")?1:-1))/250)))}:{...y.r,x:y.r.x+b/M.width,y:y.r.y+T/M.height})},onPointerUp:()=>{g.current=null,c()},onPointerCancel:()=>{g.current=null,c()},children:[Y.jsx("svg",{className:"uv-guide",viewBox:e?"22 0 24 22":"0 0 10 16",children:e?Xy.map(([m,y,M,b],T)=>Y.jsx("rect",{x:m,y,width:M,height:b},T)):Y.jsx("rect",{x:"0",y:"0",width:"10",height:"16"})}),Y.jsx("canvas",{ref:h,width:e?480:300,height:e?440:480}),!o.image&&Y.jsxs("button",{className:"upload-empty",onClick:d,children:[Y.jsx(ep,{size:24}),Y.jsx("span",{children:"Drop artwork here"}),Y.jsx("small",{children:"or choose an image"})]}),o.image&&Y.jsxs(Y.Fragment,{children:[Y.jsx("i",{className:"frame-boundary"}),["tl","tr","bl","br"].map(m=>Y.jsx("i",{"data-handle":m,className:`frame-handle ${m}`},m))]})]})}function Ux({project:o,elytra:e}){const i=Pt.useRef(null),r=Pt.useRef(null),[l,c]=Pt.useState(""),[d,h]=Pt.useState(!1),[p,g]=Pt.useState("Studio");return Pt.useEffect(()=>{let v,m;try{const y=document.createElement("canvas");y.width=y.height=64;const M=y.getContext("2d");M.fillStyle="#aca9a5",M.fillRect(0,0,32,16),M.fillStyle="#777572",M.fillRect(0,8,32,2),M.fillRect(24,10,8,3),M.fillStyle="#4d4c4a",M.fillRect(9,12,2,1),M.fillRect(13,12,2,1),M.fillStyle="#626260",M.fillRect(16,16,24,16),M.fillStyle="#777673",M.fillRect(40,16,16,16),M.fillRect(32,48,16,16),M.fillStyle="#aca9a5",M.fillRect(40,29,16,3),M.fillRect(32,61,16,3),M.fillStyle="#444443",M.fillRect(0,16,16,16),M.fillRect(16,48,16,16),M.fillStyle="#30302f",M.fillRect(0,29,16,3),M.fillRect(16,61,16,3),v=new Gw({canvas:i.current,width:280,height:300,skin:y,pixelRatio:Math.min(2,devicePixelRatio)}),r.current=v,v.playerObject.rotation.y=Math.PI+.3,v.controls.enablePan=!1,m=new ResizeObserver(([b])=>v==null?void 0:v.setSize(b.contentRect.width,300)),m.observe(i.current.parentElement)}catch{c("3D preview unavailable on this device")}return()=>{m==null||m.disconnect(),v==null||v.dispose(),r.current=null}},[]),Pt.useEffect(()=>{let v=!0;h(!1);const m=setTimeout(async()=>{const y=r.current;if(y)try{const M=await Mp(o,512);if(!v)return;await y.loadCape(e?M.elytra:M.cape,{backEquipment:e?"elytra":"cape"}),v&&(h(!0),c(""))}catch{v&&c("Could not render preview")}},80);return()=>{v=!1,clearTimeout(m)}},[o,e]),Pt.useEffect(()=>{const v=r.current;v&&(v.globalLight.intensity=p==="Flat"?3:2.1,v.cameraLight.intensity=p==="Flat"?0:1.1)},[p]),Y.jsxs("div",{className:"cape-preview-stage","data-preview-ready":d,children:[Y.jsxs("label",{className:"cape-lighting",children:[Y.jsx(XE,{size:14}),Y.jsxs("select",{"aria-label":"Preview lighting",value:p,onChange:v=>g(v.target.value),children:[Y.jsx("option",{children:"Studio"}),Y.jsx("option",{children:"Flat"})]})]}),Y.jsx("canvas",{ref:i,"aria-label":"Drag to rotate the 3D preview; scroll to zoom"}),l&&Y.jsx("p",{children:l})]})}function Ww({texture:o,elytra:e,name:i}){const[r,l]=Pt.useState(!1),c={...Nc(),name:i,atlas:"data:image/png;base64,"+o,elytraAtlas:"data:image/png;base64,"+(e||o)};return Y.jsxs("section",{className:"cape-review-preview","aria-label":i+" preview",children:[Y.jsxs("div",{className:"cape-tabs",children:[Y.jsx("button",{"aria-pressed":!r,onClick:()=>l(!1),children:"Cloak preview"}),Y.jsx("button",{"aria-pressed":r,onClick:()=>l(!0),children:"Elytra preview"})]}),Y.jsx(Ux,{project:c,elytra:r})]})}function qw({partner:o}={}){const[i,r]=Pt.useState(()=>(o==null?void 0:o.initial)||Nc()),[l,c]=Pt.useState(!1),[d,h]=Pt.useState([]),[p,g]=Pt.useState("front"),[v,m]=Pt.useState(!1),[y,M]=Pt.useState(!1),[b,T]=Pt.useState(""),[S,x]=Pt.useState(""),[z,C]=Pt.useState(null),[N,I]=Pt.useState([]),[G,D]=Pt.useState([]),[K,R]=Pt.useState(o?"editor":"library"),[U,ct]=Pt.useState(!1),[vt,et]=Pt.useState(null),[st,it]=Pt.useState(null),[Z]=Pt.useState(()=>null),J=Pt.useRef(null),tt=Pt.useRef(null);Pt.useEffect(()=>{var Tt,zt;K==="editor"?(window.scrollTo(0,0),(Tt=tt.current)==null||Tt.focus({preventScroll:!0})):(zt=J.current)==null||zt.focus()},[K]);const pt=Pt.useRef(i);pt.current=i;const ft=Pt.useRef(null),at=Pt.useRef(!1);Pt.useRef(0),Pt.useEffect(()=>()=>{l&&Jd(pt.current,o==null?void 0:o.draftKey).catch(()=>{})},[l]),Pt.useEffect(()=>{let Tt=!0;return Jd(void 0,o==null?void 0:o.draftKey).then(zt=>{Tt&&(zt&&r(zt),c(!0))}).catch(()=>{Tt&&(c(!0),T("Device draft storage unavailable"))}),()=>{Tt=!1}},[]),Pt.useEffect(()=>{if(!l)return;x("Saving draft…");const Tt=setTimeout(()=>{Jd(i,o==null?void 0:o.draftKey).then(()=>x("Draft saved on this device")).catch(()=>x("Draft could not be saved"))},350);return()=>clearTimeout(Tt)},[i,l]);const F=()=>{at.current||(at.current=!0,I(Tt=>[...Tt.slice(-29),pt.current]),D([]))},Et=()=>{at.current=!1},w=Tt=>{F(),r(Tt),Et()},X=()=>{N.length&&(D(Tt=>[pt.current,...Tt]),r(N[N.length-1]),I(Tt=>Tt.slice(0,-1)))},St=()=>{G.length&&(I(Tt=>[...Tt,pt.current]),r(G[0]),D(Tt=>Tt.slice(1)))},xt=async Tt=>{M(!0),T("");try{await Tt()}catch(zt){T(zt instanceof Error?zt.message:String(zt))}finally{M(!1)}},Lt=async(Tt,zt=p)=>{await xt(async()=>{const Kt=await jw(Tt);w({...pt.current,[zt]:{...El(),image:Kt},...zt==="wing"?{elytraAtlas:void 0}:{atlas:void 0}})})},Gt=(Tt,zt=p)=>r(Kt=>({...Kt,[zt]:Tt,...zt==="wing"?{elytraAtlas:void 0}:{atlas:void 0}})),$t=()=>{R("library"),it(null),T("")},bt=()=>xt(async()=>{const Tt=await Mp(i);for(const[zt,Kt]of Object.entries(Tt)){const qt=document.createElement("a");qt.href=Kt,qt.download=`${i.name.replace(/[^a-z0-9_-]/gi,"-")}-${zt==="cape"?"cloak":zt}.png`,qt.click()}}),V=i[p].image?i[p]:{...i[p],image:p==="front"?"":i.front.image};return l&&(i.capeId||i.atlas||i.front.image||i.back.image||i.wing.image||!["Untitled cloak","Untitled cape"].includes(i.name)||i.width!==1024||i.requiresCode||i.featured||i.shopListed),Y.jsxs("main",{className:"cape-workspace","data-view":K,"aria-busy":y,children:[!1,K==="editor"&&Y.jsxs(Y.Fragment,{children:[Y.jsxs("button",{className:"cape-back",onClick:(o==null?void 0:o.onBack)||$t,disabled:y,children:[Y.jsx(My,{size:16})," ",o?"Back to my cloaks":"Back to library"]}),Y.jsxs("header",{className:"cape-heading",children:[Y.jsxs("div",{children:[Y.jsx("h1",{ref:tt,tabIndex:-1,children:(st==null?void 0:st.name)||(i.capeId||o!=null&&o.initial.front.image?"Edit cloak":"New cloak")}),Y.jsx("p",{children:st?$E(st)+" · Animated":S||"Loading your draft…"})]}),!st&&Y.jsxs("div",{className:"actions",children:[o&&Y.jsx("button",{disabled:y||!l||!i.front.image&&!i.atlas||!i.name.trim(),onClick:()=>xt(()=>o.onSave(i,!1)),children:"Save draft"}),Y.jsxs("button",{disabled:y||!l||!i.front.image&&!i.atlas||!i.name.trim(),className:"primary cape-publish","aria-busy":y,onClick:()=>xt(()=>o.onSave(i,!0)),children:[Y.jsx(ep,{size:16}),y?"Working…":"Submit for review"]})]})]}),b&&Y.jsx("div",{className:"cape-message",role:"status",children:b}),Y.jsxs(Y.Fragment,{children:[Y.jsxs("div",{className:"cape-layout",children:[Y.jsxs("section",{className:"cape-editor",children:[Y.jsxs("div",{className:"cape-editor-tools",children:[Y.jsx("input",{"aria-label":"Cloak name",maxLength:64,value:i.name,disabled:y||!l,onChange:Tt=>w({...i,name:Tt.target.value})}),Y.jsx("button",{"aria-label":"Undo",disabled:!N.length||y,onClick:X,children:Y.jsx(qE,{size:17})}),Y.jsx("button",{"aria-label":"Redo",disabled:!G.length||y,onClick:St,children:Y.jsx(kE,{size:17})})]}),Y.jsxs("fieldset",{disabled:y||!l,className:"cape-edit-controls",children:[Y.jsxs("div",{className:"cape-art-heading",children:[Y.jsx("h2",{children:"Artwork"}),Y.jsx("div",{className:"cape-tabs",role:"group","aria-label":"Artwork face",children:["front","back","wing"].map(Tt=>Y.jsx("button",{"aria-pressed":p===Tt,onClick:()=>{g(Tt),m(Tt==="wing")},children:Tt==="wing"?"Elytra":Tt==="front"?"Front":"Back"},Tt))})]}),Y.jsx("div",{className:"cape-drawing-surface",onDragOver:Tt=>Tt.preventDefault(),onDrop:Tt=>{Tt.preventDefault(),Tt.dataTransfer.files[0]&&Lt(Tt.dataTransfer.files[0])},children:Y.jsx(Xw,{label:p==="wing"?"Elytra":"Cloak",wing:p==="wing",region:V,onUpload:()=>{var Tt;return(Tt=ft.current)==null?void 0:Tt.click()},onBegin:F,onEnd:Et,onChange:Tt=>Gt(Tt,p)})}),Y.jsxs("div",{className:"cape-image-tools",children:[Y.jsxs("button",{onClick:()=>{var Tt;return(Tt=ft.current)==null?void 0:Tt.click()},children:[Y.jsx(ep,{size:16}),"Upload ",p==="wing"?"elytra":p," image"]}),Y.jsxs("button",{disabled:!V.image,onClick:()=>{F(),Gt({...V,x:0,y:0,scale:1}),Et()},children:[Y.jsx(jE,{size:16}),"Fit"]}),Y.jsxs("button",{disabled:!V.image,"aria-pressed":V.mirror,onClick:()=>{F(),Gt({...V,mirror:!V.mirror}),Et()},children:[Y.jsx(WE,{size:16}),"Mirror"]})]}),Y.jsx("p",{className:"cape-frame-help",children:p!=="front"&&!i[p].image&&i.front.image?"Uses your front artwork. Upload an image to replace it.":"Drag to position · Scroll to zoom · Arrow keys to nudge"})]}),!1]}),Y.jsxs("aside",{className:"cape-inspector",children:[Y.jsxs("div",{className:"cape-tabs",children:[Y.jsx("button",{"aria-pressed":!v,onClick:()=>m(!1),children:"Cloak preview"}),Y.jsx("button",{"aria-pressed":v,onClick:()=>m(!0),children:"Elytra preview"})]}),Y.jsx(Ux,{project:i,elytra:v}),Y.jsx("p",{className:"preview-hint",children:"Drag to orbit · Scroll to zoom"}),Y.jsxs("fieldset",{disabled:y||!l,children:[Y.jsxs("label",{children:["Texture size",Y.jsx("select",{"aria-label":"Texture size",value:i.width,onChange:Tt=>w({...i,width:Number(Tt.target.value)}),children:[64,256,512,1024,2048,4096].map(Tt=>Y.jsxs("option",{value:Tt,children:[Tt," × ",Tt/2,Tt===4096?" · 4K":""]},Tt))})]}),Y.jsxs("h3",{children:[p==="wing"?"Elytra":p," adjustments"]}),["brightness","contrast","saturation"].map(Tt=>Y.jsxs("label",{children:[Tt,Y.jsxs("output",{children:[V[Tt],"%"]}),Y.jsx("input",{type:"range","aria-label":Tt,min:"0",max:"200",value:V[Tt],onPointerDown:F,onPointerUp:Et,onKeyDown:F,onKeyUp:Et,onChange:zt=>Gt({...V,[Tt]:Number(zt.target.value)})})]},Tt)),Y.jsxs("button",{onClick:bt,disabled:!i.front.image&&!i.atlas,children:[Y.jsx(FE,{size:16}),"Export both textures"]})]})]})]}),Y.jsx("input",{ref:ft,hidden:!0,type:"file",accept:"image/png,image/jpeg,image/webp",onChange:Tt=>{var zt;(zt=Tt.target.files)!=null&&zt[0]&&Lt(Tt.target.files[0]),Tt.target.value=""}})]})]})]})}const bc={draft:"Draft",pending:"In review",changes_requested:"Changes requested",approved:"Approved"},xl="/v1/partner/capes",$d=o=>o instanceof Error?o.message:String(o),Vr=(o,e="GET",i)=>TE("partner_request",{path:o,method:e,body:i??null}).catch(r=>{throw Error(YE(r))});function Yw(){var at;const[o,e]=Pt.useState(null),[i,r]=Pt.useState([]),l=Pt.useMemo(()=>nb(F=>Vr(xl+"/"+encodeURIComponent(F)),"partner:"+(o==null?void 0:o.uuid)),[o==null?void 0:o.uuid]),[c,d]=Pt.useState("Overview"),[h,p]=Pt.useState("all"),[g,v]=Pt.useState(""),[m,y]=Pt.useState(null),[M,b]=Pt.useState(null),[T,S]=Pt.useState(!0),[x,z]=Pt.useState(""),[C,N]=Pt.useState(""),[I,G]=Pt.useState(!1),D=Pt.useRef(0),K=Pt.useRef(0),R=Pt.useRef(!1),U=Pt.useCallback(async()=>{const F=++D.current;try{const Et=await Vr("/v1/partner/session");if(F!==D.current)return;if(e(Et),Et.role!=="Partner"||!Et.canOpenStudio){++K.current,r([]),y(null),b(null),z("");return}const w=await Vr(xl);F===D.current&&(r(w.items),z(""))}catch(Et){F===D.current&&z($d(Et))}finally{F===D.current&&S(!1)}},[]);Pt.useEffect(()=>{U();const F=()=>{document.hidden||U()},Et=setInterval(F,2e4);return window.addEventListener("focus",F),()=>{D.current++,K.current++,clearInterval(Et),window.removeEventListener("focus",F)}},[U]);function ct(F){++K.current,R.current=!1,G(!1),d(F),b(null),y(null),z(""),N("")}function vt(){if(!o)return;const F="delight.partner.new."+o.uuid;let Et=crypto.randomUUID();try{const w=localStorage.getItem(F);w?Et=w:localStorage.setItem(F,Et)}catch{}z(""),N(""),b(null),y({id:Et,initial:{...Nc(),requiresCode:!0,shopListed:!1},version:0,draftKey:"partner:"+o.uuid+":"+Et+":0"})}async function et(F,Et=!1){if(!o||R.current)return;R.current=!0;const w=++K.current;G(!0),z(""),N("");try{const X=await Vr(xl+"/"+F.id);if(w!==K.current)return;if(Et||X.status==="draft"){if(X.status==="pending")throw Error("This submission is in review.");const St=await Vw("data:image/png;base64,"+X.texture,X.elytra?"data:image/png;base64,"+X.elytra:void 0),xt=new Image;if(xt.src=St.atlas,await xt.decode(),w!==K.current)return;b(null),y({id:X.id,version:X.version,draftKey:"partner:"+o.uuid+":"+X.id+":"+X.version,initial:{...Nc(),...St,width:xt.naturalWidth,name:X.name,requiresCode:X.requiresCode,shopListed:X.shopListed,featured:X.featured}})}else b(X),y(null)}catch(X){w===K.current&&z($d(X))}finally{w===K.current&&(G(!1),R.current=!1)}}async function st(F,Et){if(!m||!o)throw Error("Reopen your draft to continue.");const w=await Mp(F),X=xl+"/"+m.id,St=await Vr(X,"PUT",{expectedVersion:m.version,name:F.name.trim(),texture:w.cape.split(",")[1],elytra:w.elytra.split(",")[1],requiresCode:!!F.requiresCode,shopListed:F.shopListed!==!1,featured:!!F.featured});y(xt=>xt&&xt.id===St.id?{...xt,version:St.version}:xt);try{const xt="delight.partner.new."+o.uuid;localStorage.getItem(xt)===St.id&&localStorage.removeItem(xt)}catch{}if(Et)try{await Vr(X+"/submit","POST",{expectedVersion:St.version})}catch(xt){throw await U(),Error("Draft saved. Submission failed: "+$d(xt))}ct("My cloaks"),p("all"),N(Et?"Cloak submitted for review.":"Draft saved."),await U()}const it=i.filter(F=>!!F.revision),Z=it.find(F=>F.id===g)||it[0],J=[...i].sort((F,Et)=>Et.updatedAt-F.updatedAt),tt=c==="Overview"?J.slice(0,5):J.filter(F=>h==="all"||F.status===h),pt=M&&i.find(F=>F.id===M.id),ft=Z&&Z.revision?Y.jsx(ZE,{base:xl+"/"+Z.id+"/codes",revision:Z.revision,request:Vr,showHeading:!1},Z.id):null;return!o||o.role!=="Partner"||!o.canOpenStudio?Y.jsxs("main",{className:"partner-gate",children:[Y.jsx("h1",{children:"Partner Studio"}),Y.jsx("p",{role:"status",children:x||(T?"Connecting to Delight…":"Partner access is required for this Minecraft account.")}),Y.jsxs("button",{onClick:U,children:[Y.jsx(Vv,{size:15}),"Retry"]})]}):Y.jsxs("div",{className:"partner-shell admin-workspaces",children:[!m&&Y.jsxs("aside",{className:"partner-rail",children:[Y.jsxs("div",{className:"partner-wordmark",children:[Y.jsx(Fy,{size:19}),"Partner Studio"]}),Y.jsx("nav",{"aria-label":"Partner workspace",children:[["Overview",HE],["My cloaks",VE],["Redemption codes",Gv]].map(([F,Et])=>Y.jsxs("button",{"aria-current":F===c?"page":void 0,onClick:()=>ct(F),children:[Y.jsx(Et,{size:16}),F]},F))}),Y.jsx("div",{className:"partner-account",children:o.name})]}),Y.jsxs("main",{className:m?"partner-main editing":"partner-main",children:[x&&Y.jsxs("div",{className:"partner-message",role:"alert",children:[x," ",Y.jsx("button",{onClick:U,title:"Refresh","aria-label":"Refresh",children:Y.jsx(Vv,{size:14})})]}),C&&Y.jsxs("div",{className:"partner-message",role:"status",children:[Y.jsx(Ty,{size:15}),C]}),m?Y.jsx(qw,{partner:{initial:m.initial,draftKey:m.draftKey,onSave:st,onBack:()=>ct("My cloaks")}},m.id):M&&pt?Y.jsxs(Y.Fragment,{children:[Y.jsxs("button",{onClick:()=>b(null),children:[Y.jsx(My,{size:15}),"Back"]}),Y.jsxs("header",{className:"partner-heading",children:[Y.jsxs("div",{children:[Y.jsx("h1",{children:pt.name}),Y.jsx("p",{children:bc[pt.status]})]}),pt.status!=="pending"&&Y.jsx("button",{disabled:I,onClick:()=>et(pt,!0),children:"Edit design"})]}),pt.feedback&&Y.jsxs("div",{className:"partner-feedback",children:[Y.jsx("h2",{children:"Reviewer feedback"}),Y.jsx("p",{children:pt.feedback})]}),Y.jsx(Ww,{name:M.name,texture:M.texture,elytra:M.elytra}),((at=M.history)==null?void 0:at.length)>0&&Y.jsxs("section",{className:"partner-history",children:[Y.jsx("h2",{children:"Review history"}),M.history.map(F=>Y.jsxs("div",{children:[Y.jsx("span",{children:bc[F.status]}),Y.jsx("time",{dateTime:new Date(F.createdAt).toISOString(),children:new Date(F.createdAt).toLocaleDateString()}),F.feedback&&Y.jsx("p",{children:F.feedback})]},F.version))]}),pt.revision&&Y.jsxs("button",{onClick:()=>{v(pt.id),ct("Redemption codes")},children:[Y.jsx(Gv,{size:15}),"Manage codes"]})]}):Y.jsxs(Y.Fragment,{children:[Y.jsxs("header",{className:"partner-heading",children:[Y.jsx("h1",{children:c}),c!=="Redemption codes"&&Y.jsxs("button",{className:"primary",onClick:vt,children:[Y.jsx(Oy,{size:16}),"New cloak"]})]}),c==="Redemption codes"?Z?Y.jsxs(Y.Fragment,{children:[Y.jsxs("label",{className:"partner-picker",children:["Approved cloak",Y.jsx("select",{value:Z.id,onChange:F=>v(F.target.value),children:it.map(F=>Y.jsx("option",{value:F.id,children:F.name},F.id))})]}),ft]}):Y.jsx("p",{className:"partner-empty",children:"Codes become available when a cloak is approved."}):Y.jsxs(Y.Fragment,{children:[c==="Overview"?Y.jsx("h2",{children:"Recent cloaks"}):Y.jsx("div",{className:"partner-filters",role:"group","aria-label":"Filter cloaks",children:["all","draft","pending","changes_requested","approved"].map(F=>Y.jsx("button",{"aria-pressed":h===F,onClick:()=>p(F),children:F==="all"?"All":bc[F]},F))}),tt.length?Y.jsx("div",{className:"partner-list",children:tt.map(F=>Y.jsxs("button",{disabled:I,onClick:()=>et(F),className:"partner-row",children:[Y.jsx(ib,{cape:{id:F.id,revision:String(F.version)},load:l,compact:!0},F.version),Y.jsxs("span",{className:"partner-name",children:[Y.jsx("b",{children:F.name}),F.feedback&&Y.jsx("small",{children:F.feedback})]}),Y.jsx("span",{className:"partner-status",children:bc[F.status]}),Y.jsx(IE,{size:15})]},F.id))}):Y.jsx("p",{className:"partner-empty",children:T?"Loading cloaks…":i.length?"No cloaks with this status.":"Create a cloak to start your first draft."}),c==="Overview"&&J.length>5&&Y.jsxs("button",{onClick:()=>ct("My cloaks"),children:["View all cloaks",Y.jsx(zE,{size:14})]})]})]})]})]})}bE.createRoot(document.getElementById("root")).render(Y.jsx(Yw,{}));
