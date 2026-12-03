(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))r(l);new MutationObserver(l=>{for(const c of l)if(c.type==="childList")for(const d of c.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&r(d)}).observe(document,{childList:!0,subtree:!0});function i(l){const c={};return l.integrity&&(c.integrity=l.integrity),l.referrerPolicy&&(c.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?c.credentials="include":l.crossOrigin==="anonymous"?c.credentials="omit":c.credentials="same-origin",c}function r(l){if(l.ep)return;l.ep=!0;const c=i(l);fetch(l.href,c)}})();var _d={exports:{}},cl={};/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var G0;function jE(){if(G0)return cl;G0=1;var o=Symbol.for("react.transitional.element"),t=Symbol.for("react.fragment");function i(r,l,c){var d=null;if(c!==void 0&&(d=""+c),l.key!==void 0&&(d=""+l.key),"key"in l){c={};for(var h in l)h!=="key"&&(c[h]=l[h])}else c=l;return l=c.ref,{$$typeof:o,type:r,key:d,ref:l!==void 0?l:null,props:c}}return cl.Fragment=t,cl.jsx=i,cl.jsxs=i,cl}var V0;function kE(){return V0||(V0=1,_d.exports=jE()),_d.exports}var T=kE(),yd={exports:{}},fl={},xd={exports:{}},Sd={};/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var j0;function XE(){return j0||(j0=1,(function(o){function t(X,Y){var ee=X.length;X.push(Y);e:for(;0<ee;){var xe=ee-1>>>1,fe=X[xe];if(0<l(fe,Y))X[xe]=Y,X[ee]=fe,ee=xe;else break e}}function i(X){return X.length===0?null:X[0]}function r(X){if(X.length===0)return null;var Y=X[0],ee=X.pop();if(ee!==Y){X[0]=ee;e:for(var xe=0,fe=X.length,re=fe>>>1;xe<re;){var se=2*(xe+1)-1,Oe=X[se],L=se+1,K=X[L];if(0>l(Oe,ee))L<fe&&0>l(K,Oe)?(X[xe]=K,X[L]=ee,xe=L):(X[xe]=Oe,X[se]=ee,xe=se);else if(L<fe&&0>l(K,ee))X[xe]=K,X[L]=ee,xe=L;else break e}}return Y}function l(X,Y){var ee=X.sortIndex-Y.sortIndex;return ee!==0?ee:X.id-Y.id}if(o.unstable_now=void 0,typeof performance=="object"&&typeof performance.now=="function"){var c=performance;o.unstable_now=function(){return c.now()}}else{var d=Date,h=d.now();o.unstable_now=function(){return d.now()-h}}var p=[],v=[],g=1,m=null,_=3,M=!1,b=!1,A=!1,S=!1,x=typeof setTimeout=="function"?setTimeout:null,z=typeof clearTimeout=="function"?clearTimeout:null,D=typeof setImmediate<"u"?setImmediate:null;function O(X){for(var Y=i(v);Y!==null;){if(Y.callback===null)r(v);else if(Y.startTime<=X)r(v),Y.sortIndex=Y.expirationTime,t(p,Y);else break;Y=i(v)}}function B(X){if(A=!1,O(X),!b)if(i(p)!==null)b=!0,H||(H=!0,oe());else{var Y=i(v);Y!==null&&$(B,Y.startTime-X)}}var H=!1,C=-1,J=5,R=-1;function N(){return S?!0:!(o.unstable_now()-R<J)}function he(){if(S=!1,H){var X=o.unstable_now();R=X;var Y=!0;try{e:{b=!1,A&&(A=!1,z(C),C=-1),M=!0;var ee=_;try{t:{for(O(X),m=i(p);m!==null&&!(m.expirationTime>X&&N());){var xe=m.callback;if(typeof xe=="function"){m.callback=null,_=m.priorityLevel;var fe=xe(m.expirationTime<=X);if(X=o.unstable_now(),typeof fe=="function"){m.callback=fe,O(X),Y=!0;break t}m===i(p)&&r(p),O(X)}else r(p);m=i(p)}if(m!==null)Y=!0;else{var re=i(v);re!==null&&$(B,re.startTime-X),Y=!1}}break e}finally{m=null,_=ee,M=!1}Y=void 0}}finally{Y?oe():H=!1}}}var oe;if(typeof D=="function")oe=function(){D(he)};else if(typeof MessageChannel<"u"){var W=new MessageChannel,ie=W.port2;W.port1.onmessage=he,oe=function(){ie.postMessage(null)}}else oe=function(){x(he,0)};function $(X,Y){C=x(function(){X(o.unstable_now())},Y)}o.unstable_IdlePriority=5,o.unstable_ImmediatePriority=1,o.unstable_LowPriority=4,o.unstable_NormalPriority=3,o.unstable_Profiling=null,o.unstable_UserBlockingPriority=2,o.unstable_cancelCallback=function(X){X.callback=null},o.unstable_forceFrameRate=function(X){0>X||125<X?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):J=0<X?Math.floor(1e3/X):5},o.unstable_getCurrentPriorityLevel=function(){return _},o.unstable_next=function(X){switch(_){case 1:case 2:case 3:var Y=3;break;default:Y=_}var ee=_;_=Y;try{return X()}finally{_=ee}},o.unstable_requestPaint=function(){S=!0},o.unstable_runWithPriority=function(X,Y){switch(X){case 1:case 2:case 3:case 4:case 5:break;default:X=3}var ee=_;_=X;try{return Y()}finally{_=ee}},o.unstable_scheduleCallback=function(X,Y,ee){var xe=o.unstable_now();switch(typeof ee=="object"&&ee!==null?(ee=ee.delay,ee=typeof ee=="number"&&0<ee?xe+ee:xe):ee=xe,X){case 1:var fe=-1;break;case 2:fe=250;break;case 5:fe=1073741823;break;case 4:fe=1e4;break;default:fe=5e3}return fe=ee+fe,X={id:g++,callback:Y,priorityLevel:X,startTime:ee,expirationTime:fe,sortIndex:-1},ee>xe?(X.sortIndex=ee,t(v,X),i(p)===null&&X===i(v)&&(A?(z(C),C=-1):A=!0,$(B,ee-xe))):(X.sortIndex=fe,t(p,X),b||M||(b=!0,H||(H=!0,oe()))),X},o.unstable_shouldYield=N,o.unstable_wrapCallback=function(X){var Y=_;return function(){var ee=_;_=Y;try{return X.apply(this,arguments)}finally{_=ee}}}})(Sd)),Sd}var k0;function WE(){return k0||(k0=1,xd.exports=XE()),xd.exports}var Md={exports:{}},st={};/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var X0;function qE(){if(X0)return st;X0=1;var o=Symbol.for("react.transitional.element"),t=Symbol.for("react.portal"),i=Symbol.for("react.fragment"),r=Symbol.for("react.strict_mode"),l=Symbol.for("react.profiler"),c=Symbol.for("react.consumer"),d=Symbol.for("react.context"),h=Symbol.for("react.forward_ref"),p=Symbol.for("react.suspense"),v=Symbol.for("react.memo"),g=Symbol.for("react.lazy"),m=Symbol.for("react.activity"),_=Symbol.for("react.view_transition"),M=Symbol.iterator;function b(L){return L===null||typeof L!="object"?null:(L=M&&L[M]||L["@@iterator"],typeof L=="function"?L:null)}var A={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},S=Object.assign,x={};function z(L,K,Te){this.props=L,this.context=K,this.refs=x,this.updater=Te||A}z.prototype.isReactComponent={},z.prototype.setState=function(L,K){if(typeof L!="object"&&typeof L!="function"&&L!=null)throw Error("takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,L,K,"setState")},z.prototype.forceUpdate=function(L){this.updater.enqueueForceUpdate(this,L,"forceUpdate")};function D(){}D.prototype=z.prototype;function O(L,K,Te){this.props=L,this.context=K,this.refs=x,this.updater=Te||A}var B=O.prototype=new D;B.constructor=O,S(B,z.prototype),B.isPureReactComponent=!0;var H=Array.isArray;function C(){}var J={H:null,A:null,T:null,S:null},R=Object.prototype.hasOwnProperty;function N(L,K,Te){var k=Te.ref;return{$$typeof:o,type:L,key:K,ref:k!==void 0?k:null,props:Te}}function he(L,K){return N(L.type,K,L.props)}function oe(L){return typeof L=="object"&&L!==null&&L.$$typeof===o}function W(L){var K={"=":"=0",":":"=2"};return"$"+L.replace(/[=:]/g,function(Te){return K[Te]})}var ie=/\/+/g;function $(L,K){return typeof L=="object"&&L!==null&&L.key!=null?W(""+L.key):K.toString(36)}function X(L){switch(L.status){case"fulfilled":return L.value;case"rejected":throw L.reason;default:switch(typeof L.status=="string"?L.then(C,C):(L.status="pending",L.then(function(K){L.status==="pending"&&(L.status="fulfilled",L.value=K)},function(K){L.status==="pending"&&(L.status="rejected",L.reason=K)})),L.status){case"fulfilled":return L.value;case"rejected":throw L.reason}}throw L}function Y(L,K,Te,k,pe){var be=typeof L;(be==="undefined"||be==="boolean")&&(L=null);var He=!1;if(L===null)He=!0;else switch(be){case"bigint":case"string":case"number":He=!0;break;case"object":switch(L.$$typeof){case o:case t:He=!0;break;case g:return He=L._init,Y(He(L._payload),K,Te,k,pe)}}if(He)return pe=pe(L),He=k===""?"."+$(L,0):k,H(pe)?(Te="",He!=null&&(Te=He.replace(ie,"$&/")+"/"),Y(pe,K,Te,"",function(Re){return Re})):pe!=null&&(oe(pe)&&(pe=he(pe,Te+(pe.key==null||L&&L.key===pe.key?"":(""+pe.key).replace(ie,"$&/")+"/")+He)),K.push(pe)),1;He=0;var Ae=k===""?".":k+":";if(H(L))for(var j=0;j<L.length;j++)k=L[j],be=Ae+$(k,j),He+=Y(k,K,Te,be,pe);else if(j=b(L),typeof j=="function")for(L=j.call(L),j=0;!(k=L.next()).done;)k=k.value,be=Ae+$(k,j++),He+=Y(k,K,Te,be,pe);else if(be==="object"){if(typeof L.then=="function")return Y(X(L),K,Te,k,pe);throw K=String(L),Error("Objects are not valid as a React child (found: "+(K==="[object Object]"?"object with keys {"+Object.keys(L).join(", ")+"}":K)+"). If you meant to render a collection of children, use an array instead.")}return He}function ee(L,K,Te){if(L==null)return L;var k=[],pe=0;return Y(L,k,"","",function(be){return K.call(Te,be,pe++)}),k}function xe(L){if(L._status===-1){var K=L._result,Te=K();Te.then(function(k){(L._status===0||L._status===-1)&&(L._status=1,L._result=k,Te.status===void 0&&(Te.status="fulfilled",Te.value=k))},function(k){(L._status===0||L._status===-1)&&(L._status=2,L._result=k,Te.status===void 0&&(Te.status="rejected",Te.reason=k))}),L._status===-1&&(L._status=0,L._result=Te)}if(L._status===1)return L._result.default;throw L._result}var fe=typeof reportError=="function"?reportError:function(L){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var K=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof L=="object"&&L!==null&&typeof L.message=="string"?String(L.message):String(L),error:L});if(!window.dispatchEvent(K))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",L);return}console.error(L)};function re(L){var K=J.T,Te={};Te.types=K!==null?K.types:null,J.T=Te;try{var k=L(),pe=J.S;pe!==null&&pe(Te,k),typeof k=="object"&&k!==null&&typeof k.then=="function"&&k.then(C,fe)}catch(be){fe(be)}finally{K!==null&&Te.types!==null&&(K.types=Te.types),J.T=K}}function se(L){var K=J.T;if(K!==null){var Te=K.types;Te===null?K.types=[L]:Te.indexOf(L)===-1&&Te.push(L)}else re(se.bind(null,L))}var Oe={map:ee,forEach:function(L,K,Te){ee(L,function(){K.apply(this,arguments)},Te)},count:function(L){var K=0;return ee(L,function(){K++}),K},toArray:function(L){return ee(L,function(K){return K})||[]},only:function(L){if(!oe(L))throw Error("React.Children.only expected to receive a single React element child.");return L}};return st.Activity=m,st.Children=Oe,st.Component=z,st.Fragment=i,st.Profiler=l,st.PureComponent=O,st.StrictMode=r,st.Suspense=p,st.ViewTransition=_,st.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=J,st.__COMPILER_RUNTIME={__proto__:null,c:function(L){return J.H.useMemoCache(L)}},st.addTransitionType=se,st.cache=function(L){return function(){return L.apply(null,arguments)}},st.cacheSignal=function(){return null},st.cloneElement=function(L,K,Te){if(L==null)throw Error("The argument must be a React element, but you passed "+L+".");var k=S({},L.props),pe=L.key;if(K!=null)for(be in K.key!==void 0&&(pe=""+K.key),K)!R.call(K,be)||be==="key"||be==="__self"||be==="__source"||be==="ref"&&K.ref===void 0||(k[be]=K[be]);var be=arguments.length-2;if(be===1)k.children=Te;else if(1<be){for(var He=Array(be),Ae=0;Ae<be;Ae++)He[Ae]=arguments[Ae+2];k.children=He}return N(L.type,pe,k)},st.createContext=function(L){return L={$$typeof:d,_currentValue:L,_currentValue2:L,_threadCount:0,Provider:null,Consumer:null},L.Provider=L,L.Consumer={$$typeof:c,_context:L},L},st.createElement=function(L,K,Te){var k,pe={},be=null;if(K!=null)for(k in K.key!==void 0&&(be=""+K.key),K)R.call(K,k)&&k!=="key"&&k!=="__self"&&k!=="__source"&&(pe[k]=K[k]);var He=arguments.length-2;if(He===1)pe.children=Te;else if(1<He){for(var Ae=Array(He),j=0;j<He;j++)Ae[j]=arguments[j+2];pe.children=Ae}if(L&&L.defaultProps)for(k in He=L.defaultProps,He)pe[k]===void 0&&(pe[k]=He[k]);return N(L,be,pe)},st.createRef=function(){return{current:null}},st.forwardRef=function(L){return{$$typeof:h,render:L}},st.isValidElement=oe,st.lazy=function(L){return{$$typeof:g,_payload:{_status:-1,_result:L},_init:xe}},st.memo=function(L,K){return{$$typeof:v,type:L,compare:K===void 0?null:K}},st.startTransition=re,st.unstable_useCacheRefresh=function(){return J.H.useCacheRefresh()},st.use=function(L){return J.H.use(L)},st.useActionState=function(L,K,Te){return J.H.useActionState(L,K,Te)},st.useCallback=function(L,K){return J.H.useCallback(L,K)},st.useContext=function(L){return J.H.useContext(L)},st.useDebugValue=function(){},st.useDeferredValue=function(L,K){return J.H.useDeferredValue(L,K)},st.useEffect=function(L,K){return J.H.useEffect(L,K)},st.useEffectEvent=function(L){return J.H.useEffectEvent(L)},st.useId=function(){return J.H.useId()},st.useImperativeHandle=function(L,K,Te){return J.H.useImperativeHandle(L,K,Te)},st.useInsertionEffect=function(L,K){return J.H.useInsertionEffect(L,K)},st.useLayoutEffect=function(L,K){return J.H.useLayoutEffect(L,K)},st.useMemo=function(L,K){return J.H.useMemo(L,K)},st.useOptimistic=function(L,K){return J.H.useOptimistic(L,K)},st.useReducer=function(L,K,Te){return J.H.useReducer(L,K,Te)},st.useRef=function(L){return J.H.useRef(L)},st.useState=function(L){return J.H.useState(L)},st.useSyncExternalStore=function(L,K,Te){return J.H.useSyncExternalStore(L,K,Te)},st.useTransition=function(){return J.H.useTransition()},st.version="19.3.1",st}var W0;function Mp(){return W0||(W0=1,Md.exports=qE()),Md.exports}var Ed={exports:{}},Rn={};/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var q0;function YE(){if(q0)return Rn;q0=1;var o=Mp();function t(g){var m="https://react.dev/errors/"+g;if(1<arguments.length){m+="?args[]="+encodeURIComponent(arguments[1]);for(var _=2;_<arguments.length;_++)m+="&args[]="+encodeURIComponent(arguments[_])}return"Minified React error #"+g+"; visit "+m+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function i(){}var r={d:{f:i,r:function(){throw Error(t(522))},D:i,C:i,L:i,m:i,X:i,S:i,M:i},p:0,findDOMNode:null},l=Symbol.for("react.portal"),c=Symbol.for("react.recoverable"),d=Symbol.for("react.optimistic_key");function h(g,m,_){var M=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:l,key:M==null?null:M===d?d:""+M,children:g,containerInfo:m,implementation:_}}var p=o.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;function v(g,m){if(g==="font")return"";if(typeof m=="string")return m==="use-credentials"?m:""}return Rn.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE=r,Rn.browser=function(g){return{$$typeof:c,_reason:g}},Rn.createPortal=function(g,m){var _=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!m||m.nodeType!==1&&m.nodeType!==9&&m.nodeType!==11)throw Error(t(299));return h(g,m,null,_)},Rn.flushSync=function(g){var m=p.T,_=r.p;try{if(p.T=null,r.p=2,g)return g()}finally{p.T=m,r.p=_,r.d.f()}},Rn.preconnect=function(g,m){typeof g=="string"&&(m?(m=m.crossOrigin,m=typeof m=="string"?m==="use-credentials"?m:"":void 0):m=null,r.d.C(g,m))},Rn.prefetchDNS=function(g){typeof g=="string"&&r.d.D(g)},Rn.preinit=function(g,m){if(typeof g=="string"&&m&&typeof m.as=="string"){var _=m.as,M=v(_,m.crossOrigin),b=typeof m.integrity=="string"?m.integrity:void 0,A=typeof m.fetchPriority=="string"?m.fetchPriority:void 0;_==="style"?r.d.S(g,typeof m.precedence=="string"?m.precedence:void 0,{crossOrigin:M,integrity:b,fetchPriority:A}):_==="script"&&r.d.X(g,{crossOrigin:M,integrity:b,fetchPriority:A,nonce:typeof m.nonce=="string"?m.nonce:void 0})}},Rn.preinitModule=function(g,m){if(typeof g=="string")if(typeof m=="object"&&m!==null){if(m.as==null||m.as==="script"){var _=v(m.as,m.crossOrigin);r.d.M(g,{crossOrigin:_,integrity:typeof m.integrity=="string"?m.integrity:void 0,nonce:typeof m.nonce=="string"?m.nonce:void 0,fetchPriority:typeof m.fetchPriority=="string"?m.fetchPriority:void 0})}}else m==null&&r.d.M(g)},Rn.preload=function(g,m){if(typeof g=="string"&&typeof m=="object"&&m!==null&&typeof m.as=="string"){var _=m.as,M=v(_,m.crossOrigin);r.d.L(g,_,{crossOrigin:M,integrity:typeof m.integrity=="string"?m.integrity:void 0,nonce:typeof m.nonce=="string"?m.nonce:void 0,type:typeof m.type=="string"?m.type:void 0,fetchPriority:typeof m.fetchPriority=="string"?m.fetchPriority:void 0,referrerPolicy:typeof m.referrerPolicy=="string"?m.referrerPolicy:void 0,imageSrcSet:typeof m.imageSrcSet=="string"?m.imageSrcSet:void 0,imageSizes:typeof m.imageSizes=="string"?m.imageSizes:void 0,media:typeof m.media=="string"?m.media:void 0})}},Rn.preloadModule=function(g,m){if(typeof g=="string")if(m){var _=v(m.as,m.crossOrigin);r.d.m(g,{as:typeof m.as=="string"&&m.as!=="script"?m.as:void 0,crossOrigin:_,integrity:typeof m.integrity=="string"?m.integrity:void 0,nonce:typeof m.nonce=="string"?m.nonce:void 0,fetchPriority:typeof m.fetchPriority=="string"?m.fetchPriority:void 0})}else r.d.m(g)},Rn.requestFormReset=function(g){r.d.r(g)},Rn.unstable_batchedUpdates=function(g,m){return g(m)},Rn.useFormState=function(g,m,_){return p.H.useFormState(g,m,_)},Rn.useFormStatus=function(){return p.H.useHostTransitionStatus()},Rn.version="19.3.1",Rn}var Y0;function ZE(){if(Y0)return Ed.exports;Y0=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(t){console.error(t)}}return o(),Ed.exports=YE(),Ed.exports}/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var Z0;function QE(){if(Z0)return fl;Z0=1;var o=WE(),t=Mp(),i=ZE();function r(e){var n="https://react.dev/errors/"+e;if(1<arguments.length){n+="?args[]="+encodeURIComponent(arguments[1]);for(var a=2;a<arguments.length;a++)n+="&args[]="+encodeURIComponent(arguments[a])}return"Minified React error #"+e+"; visit "+n+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}function l(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function c(e){for(var n=e,a=n;a&&!a.alternate;)n=a,(n.flags&4098)!==0&&(e=n.return),a=n.return;for(;n.return;)n=n.return;return n.tag===3?e:null}function d(e){if(e.tag===13){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function h(e){if(e.tag===31){var n=e.memoizedState;if(n===null&&(e=e.alternate,e!==null&&(n=e.memoizedState)),n!==null)return n.dehydrated}return null}function p(e){if(c(e)!==e)throw Error(r(188))}function v(e){var n=e.alternate;if(!n){if(n=c(e),n===null)throw Error(r(188));return n!==e?null:e}for(var a=e,s=n;;){var u=a.return;if(u===null)break;var f=u.alternate;if(f===null){if(s=u.return,s!==null){a=s;continue}break}if(u.child===f.child){for(f=u.child;f;){if(f===a)return p(u),e;if(f===s)return p(u),n;f=f.sibling}throw Error(r(188))}if(a.return!==s.return)a=u,s=f;else{for(var y=!1,E=u.child;E;){if(E===a){y=!0,a=u,s=f;break}if(E===s){y=!0,s=u,a=f;break}E=E.sibling}if(!y){for(E=f.child;E;){if(E===a){y=!0,a=f,s=u;break}if(E===s){y=!0,s=f,a=u;break}E=E.sibling}if(!y)throw Error(r(189))}}if(a.alternate!==s)throw Error(r(190))}if(a.tag!==3)throw Error(r(188));return a.stateNode.current===a?e:n}function g(e){var n=e.tag;if(n===5||n===26||n===27||n===6)return e;for(e=e.child;e!==null;){if(n=g(e),n!==null)return n;e=e.sibling}return null}function m(e,n,a,s,u,f){for(;e!==null;){if((e.tag===5||e.tag===27||e.tag===6)&&a(e,s,u,f)||(e.tag!==22||e.memoizedState===null)&&(n||e.tag!==5&&e.tag!==27)&&m(e.child,n,a,s,u,f))return!0;e=e.sibling}return!1}function _(e){for(e=e.return;e!==null;){if(e.tag===3||e.tag===5||e.tag===27)return e;e=e.return}return null}function M(e){var n=!1;for(e=e.return;e!==null&&(e.tag===4&&(n=!0),!(e.tag===3||e.tag===5||e.tag===27));)e=e.return;return n}function b(e){var n=[null,null],a=_(e);return a===null||A(n,e,a.child,{foundSelf:!1}),n}function A(e,n,a,s){for(;a!==null;){if(a===n)s.foundSelf=!0;else if(a.tag===5||a.tag===27||a.tag===6){if(s.foundSelf)return e[1]=a,!0;e[0]=a}else if((a.tag!==22||a.memoizedState===null)&&A(e,n,a.child,s))return!0;a=a.sibling}return!1}function S(e){switch(e.tag){case 5:case 27:case 6:return e.stateNode;case 3:return e.stateNode.containerInfo;default:throw Error(r(559))}}var x=null,z=null;function D(e,n,a){return e===a?!0:e===n?(x=e,!0):!1}function O(e,n,a){return e===a?(z=e,!1):e===n?(z!==null&&(x=e),!0):!1}function B(e){if(e===null)return null;do e=e===null?null:e.return;while(e&&e.tag!==5&&e.tag!==27&&e.tag!==3);return e||null}function H(e,n,a){for(var s=0,u=e;u;u=a(u))s++;u=0;for(var f=n;f;f=a(f))u++;for(;0<s-u;)e=a(e),s--;for(;0<u-s;)n=a(n),u--;for(;s--;){if(e===n||n!==null&&e===n.alternate)return e;e=a(e),n=a(n)}return null}var C=Object.assign,J=Symbol.for("react.element"),R=Symbol.for("react.transitional.element"),N=Symbol.for("react.portal"),he=Symbol.for("react.fragment"),oe=Symbol.for("react.strict_mode"),W=Symbol.for("react.profiler"),ie=Symbol.for("react.consumer"),$=Symbol.for("react.context"),X=Symbol.for("react.forward_ref"),Y=Symbol.for("react.suspense"),ee=Symbol.for("react.suspense_list"),xe=Symbol.for("react.memo"),fe=Symbol.for("react.lazy"),re=Symbol.for("react.activity"),se=Symbol.for("react.legacy_hidden"),Oe=Symbol.for("react.memo_cache_sentinel"),L=Symbol.for("react.view_transition"),K=Symbol.for("react.recoverable"),Te=Symbol.iterator;function k(e){return e===null||typeof e!="object"?null:(e=Te&&e[Te]||e["@@iterator"],typeof e=="function"?e:null)}var pe=Symbol.for("react.client.reference");function be(e){if(e==null)return null;if(typeof e=="function")return e.$$typeof===pe?null:e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case he:return"Fragment";case W:return"Profiler";case oe:return"StrictMode";case Y:return"Suspense";case ee:return"SuspenseList";case re:return"Activity";case L:return"ViewTransition"}if(typeof e=="object")switch(e.$$typeof){case N:return"Portal";case $:return e.displayName||"Context";case ie:return(e._context.displayName||"Context")+".Consumer";case X:var n=e.render;return e=e.displayName,e||(e=n.displayName||n.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case xe:return n=e.displayName||null,n!==null?n:be(e.type)||"Memo";case fe:n=e._payload,e=e._init;try{return be(e(n))}catch{}}return null}var He=Array.isArray,Ae=t.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,j=i.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE,Re={pending:!1,data:null,method:null,action:null},Ue=[],_e=-1;function De(e){return{current:e}}function Ke(e){0>_e||(e.current=Ue[_e],Ue[_e]=null,_e--)}function Be(e,n){_e++,Ue[_e]=e.current,e.current=n}var $e=De(null),ht=De(null),Pt=De(null),Kt=De(null);function P(e,n){switch(Be(Pt,n),Be(ht,e),Be($e,null),n.nodeType){case 9:case 11:e=(e=n.documentElement)&&(e=e.namespaceURI)?Qv(e):0;break;default:if(e=n.tagName,n=n.namespaceURI)n=Qv(n),e=Kv(n,e);else switch(e){case"svg":e=1;break;case"math":e=2;break;default:e=0}}Ke($e),Be($e,e)}function w(){Ke($e),Ke(ht),Ke(Pt)}function de(e){var n=e.memoizedState;n!==null&&(zs._currentValue=n.memoizedState,Be(Kt,e)),n=$e.current;var a=Kv(n,e.type);n!==a&&(Be(ht,e),Be($e,a))}function Ne(e){ht.current===e&&(Ke($e),Ke(ht)),Kt.current===e&&(Ke(Kt),zs._currentValue=Re)}var Ce,Pe;function qe(e){if(Ce===void 0)try{throw Error()}catch(a){var n=a.stack.trim().match(/\n( *(at )?)/);Ce=n&&n[1]||"",Pe=-1<a.stack.indexOf(`
    at`)?" (<anonymous>)":-1<a.stack.indexOf("@")?"@unknown:0:0":""}return`
`+Ce+e+Pe}var ze=!1;function me(e,n){if(!e||ze)return"";ze=!0;var a=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{var s={DetermineComponentFrameRoot:function(){try{if(n){var Ee=function(){throw Error()};if(Object.defineProperty(Ee.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(Ee,[])}catch(Ge){var q=Ge}Reflect.construct(e,[],Ee)}else{try{Ee.call()}catch(Ge){q=Ge}Ee=!1;try{var ae=Object.getOwnPropertyDescriptor(e.prototype,"props");Object.defineProperty(e.prototype,"props",{configurable:!0,set:function(){throw Error()}}),Ee=!0,new e}finally{Ee&&(ae!==void 0?Object.defineProperty(e.prototype,"props",ae):delete e.prototype.props)}}}else{try{throw Error()}catch(Ge){q=Ge}(Ee=e())&&typeof Ee.catch=="function"&&Ee.catch(function(){})}}catch(Ge){if(Ge&&q&&typeof Ge.stack=="string")return[Ge.stack,q.stack]}return[null,null]}};s.DetermineComponentFrameRoot.displayName="DetermineComponentFrameRoot";var u=Object.getOwnPropertyDescriptor(s.DetermineComponentFrameRoot,"name");u&&u.configurable&&Object.defineProperty(s.DetermineComponentFrameRoot,"name",{value:"DetermineComponentFrameRoot"});var f=s.DetermineComponentFrameRoot(),y=f[0],E=f[1];if(y&&E){var I=y.split(`
`),Q=E.split(`
`);for(u=s=0;s<I.length&&!I[s].includes("DetermineComponentFrameRoot");)s++;for(;u<Q.length&&!Q[u].includes("DetermineComponentFrameRoot");)u++;if(s===I.length||u===Q.length)for(s=I.length-1,u=Q.length-1;1<=s&&0<=u&&I[s]!==Q[u];)u--;for(;1<=s&&0<=u;s--,u--)if(I[s]!==Q[u]){if(s!==1||u!==1)do if(s--,u--,0>u||I[s]!==Q[u]){var le=`
`+I[s].replace(" at new "," at ");return e.displayName&&le.includes("<anonymous>")&&(le=le.replace("<anonymous>",e.displayName)),le}while(1<=s&&0<=u);break}}}finally{ze=!1,Error.prepareStackTrace=a}return(a=e?e.displayName||e.name:"")?qe(a):""}function F(e,n){switch(e.tag){case 26:case 27:case 5:return qe(e.type);case 16:return qe("Lazy");case 13:return e.child!==n&&n!==null?qe("Suspense Fallback"):qe("Suspense");case 19:return qe("SuspenseList");case 0:case 15:return me(e.type,!1);case 11:return me(e.type.render,!1);case 1:return me(e.type,!0);case 31:return qe("Activity");case 30:return qe("ViewTransition");default:return""}}function we(e){try{var n="",a=null;do n+=F(e,a),a=e,e=e.return;while(e);return n}catch(s){return`
Error generating stack: `+s.message+`
`+s.stack}}var je=Object.prototype.hasOwnProperty,Fe=o.unstable_scheduleCallback,Ve=o.unstable_cancelCallback,rt=o.unstable_shouldYield,vt=o.unstable_requestPaint,V=o.unstable_now,ke=o.unstable_getCurrentPriorityLevel,ge=o.unstable_ImmediatePriority,Le=o.unstable_UserBlockingPriority,Ie=o.unstable_NormalPriority,dt=o.unstable_LowPriority,Et=o.unstable_IdlePriority,zt=o.log,zn=o.unstable_setDisableYieldValue,wt=null,Xt=null;function Wt(e){if(typeof zt=="function"&&zn(e),Xt&&typeof Xt.setStrictMode=="function")try{Xt.setStrictMode(wt,e)}catch{}}var Dn=Math.clz32?Math.clz32:Kr,Ll=Math.log,Wc=Math.LN2;function Kr(e){return e>>>=0,e===0?32:31-(Ll(e)/Wc|0)|0}var dr=256,Ji=262144,pr=4194304;function $i(e){var n=e&42;if(n!==0)return n;switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:return 64;case 128:return 128;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:return e&-e;case 262144:case 524288:case 1048576:case 2097152:return e&3932160;case 4194304:case 8388608:case 16777216:case 33554432:return e&62914560;case 67108864:return 67108864;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 0;default:return e}}function Jr(e,n,a){var s=e.pendingLanes;if(s===0)return 0;var u=0,f=e.suspendedLanes,y=e.pingedLanes;e=e.warmLanes;var E=s&134217727;return E!==0?(s=E&~f,s!==0?u=$i(s):(y&=E,y!==0?u=$i(y):a||(a=E&~e,a!==0&&(u=$i(a))))):(E=s&~f,E!==0?u=$i(E):y!==0?u=$i(y):a||(a=s&~e,a!==0&&(u=$i(a)))),u===0?0:n!==0&&n!==u&&(n&f)===0&&(f=u&-u,a=n&-n,f>=a||f===32&&(a&4194048)!==0)?n:u}function mr(e,n){return(e.pendingLanes&~(e.suspendedLanes&~e.pingedLanes)&n)===0}function U(e,n){(n&8)!==0&&(n|=n&32);var a=e.entangledLanes;if(a!==0)for(e=e.entanglements,a&=n;0<a;){var s=31-Dn(a),u=1<<s;n|=e[s],a&=~u}return n}function ue(e,n){switch(e){case 1:case 2:case 4:case 8:case 64:return n+250;case 16:case 32:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return n+5e3;case 4194304:case 8388608:case 16777216:case 33554432:return-1;case 67108864:case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Se(){var e=pr;return pr<<=1,(pr&62914560)===0&&(pr=4194304),e}function ce(e){for(var n=[],a=0;31>a;a++)n.push(e);return n}function ye(e,n){e.pendingLanes|=n,n!==268435456&&(e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0)}function Ye(e,n,a,s,u,f){var y=e.pendingLanes;e.pendingLanes=a,e.suspendedLanes=0,e.pingedLanes=0,e.warmLanes=0,e.expiredLanes&=a,e.entangledLanes&=a,e.errorRecoveryDisabledLanes&=a,e.shellSuspendCounter=0;var E=e.entanglements,I=e.expirationTimes,Q=e.hiddenUpdates;for(a=y&~a;0<a;){var le=31-Dn(a),Ee=1<<le;E[le]=0,I[le]=-1;var q=Q[le];if(q!==null)for(Q[le]=null,le=0;le<q.length;le++){var ae=q[le];ae!==null&&(ae.lane&=-536870913)}a&=~Ee}s!==0&&et(e,s,0),f!==0&&u===0&&e.tag!==0&&(e.suspendedLanes|=f&~(y&~n))}function et(e,n,a){e.pendingLanes|=n,e.suspendedLanes&=~n;var s=31-Dn(n);e.entangledLanes|=n,e.entanglements[s]=e.entanglements[s]|1073741824|a&261930}function it(e,n){var a=e.entangledLanes|=n;for(e=e.entanglements;a;){var s=31-Dn(a),u=1<<s;u&n|e[s]&n&&(e[s]|=n),a&=~u}}function at(e,n){var a=n&-n;return a=(a&42)!==0?1:ct(a),(a&(e.suspendedLanes|n))!==0?0:a}function ct(e){switch(e){case 2:e=1;break;case 8:e=4;break;case 32:e=16;break;case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:e=128;break;case 268435456:e=134217728;break;default:e=0}return e}function tt(e){return e&=-e,2<e?8<e?(e&134217727)!==0?32:268435456:8:2}function ot(){var e=j.p;return e!==0?e:(e=window.event,e===void 0?32:O0(e.type))}function kt(e,n){var a=j.p;try{return j.p=e,n()}finally{j.p=a}}var Rt=Math.random().toString(36).slice(2),Dt="__reactFiber$"+Rt,qt="__reactProps$"+Rt,Bt="__reactContainer$"+Rt,pt="__reactEvents$"+Rt,xo="__reactListeners$"+Rt,tn="__reactHandles$"+Rt,Pi="__reactResources$"+Rt,Da="__reactMarker$"+Rt,zi="__reactLoad$"+Rt;function La(e){delete e[Dt],delete e[qt],delete e[xo],delete e[tn]}function Jt(e){var n;if(n=e[Dt])return n;for(var a=e.parentNode;a;){if(n=a[Bt]||a[Dt]){if(a=n.alternate,n.child!==null||a!==null&&a.child!==null)for(e=p0(e);e!==null;){if(a=e[Dt])return a;e=p0(e)}return n}e=a,a=e.parentNode}return null}function kn(e){if(e=e[Dt]||e[Bt]){var n=e.tag;if(n===5||n===6||n===13||n===31||n===26||n===27||n===3)return e}return null}function ea(e){var n=e.tag;if(n===5||n===26||n===27||n===6)return e.stateNode;throw Error(r(33))}function un(e){var n=e[Pi];return n||(n=e[Pi]={hoistableStyles:new Map,hoistableScripts:new Map}),n}function nn(e){e[Da]=!0}function Ul(e){e[zi]=void 0}var So=new Set,Np={};function gr(e,n){$r(e,n),$r(e+"Capture",n)}function $r(e,n){for(Np[e]=n,e=0;e<n.length;e++)So.add(n[e])}var oS=RegExp("^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"),Op={},Pp={};function lS(e){return je.call(Pp,e)?!0:je.call(Op,e)?!1:oS.test(e)?Pp[e]=!0:(Op[e]=!0,!1)}var bt=!1;function zp(){var e=bt;return bt=!1,e}function Nl(e,n,a){if(lS(n))if(a===null)e.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":e.removeAttribute(n);return;case"boolean":var s=n.toLowerCase().slice(0,5);if(s!=="data-"&&s!=="aria-"){e.removeAttribute(n);return}}e.setAttribute(n,a)}}function Ol(e,n,a){if(a===null)e.removeAttribute(n);else{switch(typeof a){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(n);return}e.setAttribute(n,a)}}function ta(e,n,a,s){if(s===null)e.removeAttribute(a);else{switch(typeof s){case"undefined":case"function":case"symbol":case"boolean":e.removeAttribute(a);return}e.setAttributeNS(n,a,s)}}function Kn(e){switch(typeof e){case"bigint":case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function Ip(e){var n=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(n==="checkbox"||n==="radio")}function uS(e,n,a){var s=Object.getOwnPropertyDescriptor(e.constructor.prototype,n);if(!e.hasOwnProperty(n)&&typeof s<"u"&&typeof s.get=="function"&&typeof s.set=="function"){var u=s.get,f=s.set;return Object.defineProperty(e,n,{configurable:!0,get:function(){return u.call(this)},set:function(y){a=""+y,f.call(this,y)}}),Object.defineProperty(e,n,{enumerable:s.enumerable}),{getValue:function(){return a},setValue:function(y){a=""+y},stopTracking:function(){e._valueTracker=null,delete e[n]}}}}function qc(e){if(!e._valueTracker){var n=Ip(e)?"checked":"value";e._valueTracker=uS(e,n,""+e[n])}}function Bp(e){if(!e)return!1;var n=e._valueTracker;if(!n)return!0;var a=n.getValue(),s="";return e&&(s=Ip(e)?e.checked?"true":"false":e.value),e=s,e!==a?(n.setValue(e),!0):!1}var cS=/[\n"\\]/g;function li(e){return e.replace(cS,function(n){return"\\"+n.charCodeAt(0).toString(16)+" "})}function Yc(e,n,a,s,u,f,y,E){e.name="",y!=null&&typeof y!="function"&&typeof y!="symbol"&&typeof y!="boolean"?e.type=y:e.removeAttribute("type"),n!=null?y==="number"?(n===0&&e.value===""||e.value!=n)&&(e.value=""+Kn(n)):e.value!==""+Kn(n)&&(e.value=""+Kn(n)):y!=="submit"&&y!=="reset"||e.removeAttribute("value"),n!=null?y==="number"&&e.value==n?Zc(e,Kn(e.value)):Zc(e,Kn(n)):a!=null?Zc(e,Kn(a)):s!=null&&e.removeAttribute("value"),u==null&&f!=null&&(e.defaultChecked=!!f),u!=null&&(e.checked=u&&typeof u!="function"&&typeof u!="symbol"),E!=null&&typeof E!="function"&&typeof E!="symbol"&&typeof E!="boolean"?e.name=""+Kn(E):e.removeAttribute("name")}function Fp(e,n,a,s,u,f,y,E){if(f!=null&&typeof f!="function"&&typeof f!="symbol"&&typeof f!="boolean"&&(e.type=f),n!=null||a!=null){if(!(f!=="submit"&&f!=="reset"||n!=null)){qc(e);return}a=a!=null?""+Kn(a):"",n=n!=null?""+Kn(n):a,E||n===e.value||(e.value=n),e.defaultValue=n}s=s??u,s=typeof s!="function"&&typeof s!="symbol"&&!!s,e.checked=E?e.checked:!!s,e.defaultChecked=!!s,y!=null&&typeof y!="function"&&typeof y!="symbol"&&typeof y!="boolean"&&(e.name=y),qc(e)}function Zc(e,n){e.defaultValue!==""+n&&(e.defaultValue=""+n)}function es(e,n,a,s){if(e=e.options,n){n={};for(var u=0;u<a.length;u++)n["$"+a[u]]=!0;for(a=0;a<e.length;a++)u=n.hasOwnProperty("$"+e[a].value),e[a].selected!==u&&(e[a].selected=u),u&&s&&(e[a].defaultSelected=!0)}else{for(a=""+Kn(a),n=null,u=0;u<e.length;u++){if(e[u].value===a){e[u].selected=!0,s&&(e[u].defaultSelected=!0);return}n!==null||e[u].disabled||(n=e[u])}n!==null&&(n.selected=!0)}}function Hp(e,n,a){if(n!=null&&(n=""+Kn(n),n!==e.value&&(e.value=n),a==null)){e.defaultValue!==n&&(e.defaultValue=n);return}e.defaultValue=a!=null?""+Kn(a):""}function Gp(e,n,a,s){if(n==null){if(s!=null){if(a!=null)throw Error(r(92));if(He(s)){if(1<s.length)throw Error(r(93));s=s[0]}a=s}a==null&&(a=""),n=a}a=Kn(n),e.defaultValue=a,s=e.textContent,s===a&&s!==""&&s!==null&&(e.value=s),qc(e)}function ts(e,n){if(n){var a=e.firstChild;if(a&&a===e.lastChild&&a.nodeType===3){a.nodeValue=n;return}}e.textContent=n}var fS=new Set("animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(" "));function Vp(e,n,a){var s=n.indexOf("--")===0;a==null||typeof a=="boolean"||a===""?s?e.setProperty(n,""):n==="float"?e.cssFloat="":e[n]="":s?e.setProperty(n,a):typeof a!="number"||a===0||fS.has(n)?n==="float"?e.cssFloat=a:e[n]=(""+a).trim():e[n]=a+"px"}function jp(e,n,a){if(n!=null&&typeof n!="object")throw Error(r(62));if(e=e.style,a!=null){for(var s in a)!a.hasOwnProperty(s)||n!=null&&n.hasOwnProperty(s)||(s.indexOf("--")===0?e.setProperty(s,""):s==="float"?e.cssFloat="":e[s]="",bt=!0);for(var u in n)s=n[u],n.hasOwnProperty(u)&&a[u]!==s&&(Vp(e,u,s),bt=!0)}else for(var f in n)n.hasOwnProperty(f)&&Vp(e,f,n[f])}function Qc(e){if(e.indexOf("-")===-1)return!1;switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var hS=new Map([["acceptCharset","accept-charset"],["htmlFor","for"],["httpEquiv","http-equiv"],["crossOrigin","crossorigin"],["accentHeight","accent-height"],["alignmentBaseline","alignment-baseline"],["arabicForm","arabic-form"],["baselineShift","baseline-shift"],["capHeight","cap-height"],["clipPath","clip-path"],["clipRule","clip-rule"],["colorInterpolation","color-interpolation"],["colorInterpolationFilters","color-interpolation-filters"],["colorProfile","color-profile"],["colorRendering","color-rendering"],["dominantBaseline","dominant-baseline"],["enableBackground","enable-background"],["fillOpacity","fill-opacity"],["fillRule","fill-rule"],["floodColor","flood-color"],["floodOpacity","flood-opacity"],["fontFamily","font-family"],["fontSize","font-size"],["fontSizeAdjust","font-size-adjust"],["fontStretch","font-stretch"],["fontStyle","font-style"],["fontVariant","font-variant"],["fontWeight","font-weight"],["glyphName","glyph-name"],["glyphOrientationHorizontal","glyph-orientation-horizontal"],["glyphOrientationVertical","glyph-orientation-vertical"],["horizAdvX","horiz-adv-x"],["horizOriginX","horiz-origin-x"],["imageRendering","image-rendering"],["letterSpacing","letter-spacing"],["lightingColor","lighting-color"],["markerEnd","marker-end"],["markerMid","marker-mid"],["markerStart","marker-start"],["maskType","mask-type"],["overlinePosition","overline-position"],["overlineThickness","overline-thickness"],["paintOrder","paint-order"],["panose-1","panose-1"],["pointerEvents","pointer-events"],["renderingIntent","rendering-intent"],["shapeRendering","shape-rendering"],["stopColor","stop-color"],["stopOpacity","stop-opacity"],["strikethroughPosition","strikethrough-position"],["strikethroughThickness","strikethrough-thickness"],["strokeDasharray","stroke-dasharray"],["strokeDashoffset","stroke-dashoffset"],["strokeLinecap","stroke-linecap"],["strokeLinejoin","stroke-linejoin"],["strokeMiterlimit","stroke-miterlimit"],["strokeOpacity","stroke-opacity"],["strokeWidth","stroke-width"],["textAnchor","text-anchor"],["textDecoration","text-decoration"],["textRendering","text-rendering"],["transformOrigin","transform-origin"],["underlinePosition","underline-position"],["underlineThickness","underline-thickness"],["unicodeBidi","unicode-bidi"],["unicodeRange","unicode-range"],["unitsPerEm","units-per-em"],["vAlphabetic","v-alphabetic"],["vHanging","v-hanging"],["vIdeographic","v-ideographic"],["vMathematical","v-mathematical"],["vectorEffect","vector-effect"],["vertAdvY","vert-adv-y"],["vertOriginX","vert-origin-x"],["vertOriginY","vert-origin-y"],["wordSpacing","word-spacing"],["writingMode","writing-mode"],["xmlnsXlink","xmlns:xlink"],["xHeight","x-height"]]),dS=/^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;function Pl(e){return dS.test(""+e)?"javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')":e}function Ii(){}var Kc=null;function Jc(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var ns=null,is=null;function kp(e){var n=kn(e);if(n&&(e=n.stateNode)){var a=e[qt]||null;e:switch(e=n.stateNode,n.type){case"input":if(Yc(e,a.value,a.defaultValue,a.defaultValue,a.checked,a.defaultChecked,a.type,a.name),n=a.name,a.type==="radio"&&n!=null){for(a=e;a.parentNode;)a=a.parentNode;for(a=a.querySelectorAll('input[name="'+li(""+n)+'"][type="radio"]'),n=0;n<a.length;n++){var s=a[n];if(s!==e&&s.form===e.form){var u=s[qt]||null;if(!u)throw Error(r(90));Yc(s,u.value,u.defaultValue,u.defaultValue,u.checked,u.defaultChecked,u.type,u.name)}}for(n=0;n<a.length;n++)s=a[n],s.form===e.form&&Bp(s)}break e;case"textarea":Hp(e,a.value,a.defaultValue);break e;case"select":n=a.value,n!=null&&es(e,!!a.multiple,n,!1)}}}var $c=!1;function Xp(e,n,a){if($c)return e(n,a);$c=!0;try{var s=e(n);return s}finally{if($c=!1,(ns!==null||is!==null)&&(Pu(),ns&&(n=ns,e=is,is=ns=null,kp(n),e)))for(n=0;n<e.length;n++)kp(e[n])}}function Mo(e,n){var a=e.stateNode;if(a===null)return null;var s=a[qt]||null;if(s===null)return null;a=s[n];e:switch(n){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(s=!s.disabled)||(e=e.type,s=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!s;break e;default:e=!1}if(e)return null;if(a&&typeof a!="function")throw Error(r(231,n,typeof a));return a}var na=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),ef=!1;if(na)try{var Eo={};Object.defineProperty(Eo,"passive",{get:function(){ef=!0}}),window.addEventListener("test",Eo,Eo),window.removeEventListener("test",Eo,Eo)}catch{ef=!1}var Ua=null,tf=null,zl=null;function Wp(){if(zl)return zl;var e,n=tf,a=n.length,s,u="value"in Ua?Ua.value:Ua.textContent,f=u.length;for(e=0;e<a&&n[e]===u[e];e++);var y=a-e;for(s=1;s<=y&&n[a-s]===u[f-s];s++);return zl=u.slice(e,1<s?1-s:void 0)}function Il(e){var n=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&n===13&&(e=13)):e=n,e===10&&(e=13),32<=e||e===13?e:0}function Bl(){return!0}function qp(){return!1}function In(e){function n(a,s,u,f,y){this._reactName=a,this._targetInst=u,this.type=s,this.nativeEvent=f,this.target=y,this.currentTarget=null;for(var E in e)e.hasOwnProperty(E)&&(a=e[E],this[E]=a?a(f):f[E]);return this.isDefaultPrevented=(f.defaultPrevented!=null?f.defaultPrevented:f.returnValue===!1)?Bl:qp,this.isPropagationStopped=qp,this}return C(n.prototype,{preventDefault:function(){this.defaultPrevented=!0;var a=this.nativeEvent;a&&(a.preventDefault?a.preventDefault():typeof a.returnValue!="unknown"&&(a.returnValue=!1),this.isDefaultPrevented=Bl)},stopPropagation:function(){var a=this.nativeEvent;a&&(a.stopPropagation?a.stopPropagation():typeof a.cancelBubble!="unknown"&&(a.cancelBubble=!0),this.isPropagationStopped=Bl)},persist:function(){},isPersistent:Bl}),n}var Na={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Fl=In(Na),bo=C({},Na,{view:0,detail:0}),pS=In(bo),nf,af,To,Hl=C({},bo,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:sf,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==To&&(To&&e.type==="mousemove"?(nf=e.screenX-To.screenX,af=e.screenY-To.screenY):af=nf=0,To=e),nf)},movementY:function(e){return"movementY"in e?e.movementY:af}}),Yp=In(Hl),mS=C({},Hl,{dataTransfer:0}),gS=In(mS),vS=C({},bo,{relatedTarget:0}),rf=In(vS),_S=C({},Na,{animationName:0,elapsedTime:0,pseudoElement:0}),yS=In(_S),xS=C({},Na,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),SS=In(xS),MS=C({},Na,{data:0}),Zp=In(MS),ES={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},bS={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},TS={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function AS(e){var n=this.nativeEvent;return n.getModifierState?n.getModifierState(e):(e=TS[e])?!!n[e]:!1}function sf(){return AS}var wS=C({},bo,{key:function(e){if(e.key){var n=ES[e.key]||e.key;if(n!=="Unidentified")return n}return e.type==="keypress"?(e=Il(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?bS[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:sf,charCode:function(e){return e.type==="keypress"?Il(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Il(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),RS=In(wS),CS=C({},Hl,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),Qp=In(CS),DS=C({},Na,{submitter:0}),LS=In(DS),US=C({},bo,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:sf}),NS=In(US),OS=C({},Na,{propertyName:0,elapsedTime:0,pseudoElement:0}),PS=In(OS),zS=C({},Hl,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),IS=In(zS),BS=C({},Na,{newState:0,oldState:0,source:0}),FS=In(BS),HS=[9,13,27,32],of=na&&"CompositionEvent"in window,Ao=null;na&&"documentMode"in document&&(Ao=document.documentMode);var GS=na&&"TextEvent"in window&&!Ao,Kp=na&&(!of||Ao&&8<Ao&&11>=Ao),Jp=" ",$p=!1;function em(e,n){switch(e){case"keyup":return HS.indexOf(n.keyCode)!==-1;case"keydown":return n.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function tm(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var as=!1;function VS(e,n){switch(e){case"compositionend":return tm(n);case"keypress":return n.which!==32?null:($p=!0,Jp);case"textInput":return e=n.data,e===Jp&&$p?null:e;default:return null}}function jS(e,n){if(as)return e==="compositionend"||!of&&em(e,n)?(e=Wp(),zl=tf=Ua=null,as=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(n.ctrlKey||n.altKey||n.metaKey)||n.ctrlKey&&n.altKey){if(n.char&&1<n.char.length)return n.char;if(n.which)return String.fromCharCode(n.which)}return null;case"compositionend":return Kp&&n.locale!=="ko"?null:n.data;default:return null}}var kS={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function nm(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n==="input"?!!kS[e.type]:n==="textarea"}function im(e,n,a,s){ns?is?is.push(s):is=[s]:ns=s,n=Gu(n,"onChange"),0<n.length&&(a=new Fl("onChange","change",null,a,s),e.push({event:a,listeners:n}))}var wo=null,Ro=null;function XS(e){kv(e,0)}function Gl(e){var n=ea(e);if(Bp(n))return e}function am(e,n){if(e==="change")return n}var rm=!1;if(na){var lf;if(na){var uf="oninput"in document;if(!uf){var sm=document.createElement("div");sm.setAttribute("oninput","return;"),uf=typeof sm.oninput=="function"}lf=uf}else lf=!1;rm=lf&&(!document.documentMode||9<document.documentMode)}function om(){wo&&(wo.detachEvent("onpropertychange",lm),Ro=wo=null)}function lm(e){if(e.propertyName==="value"&&Gl(Ro)){var n=[];im(n,Ro,e,Jc(e)),Xp(XS,n)}}function WS(e,n,a){e==="focusin"?(om(),wo=n,Ro=a,wo.attachEvent("onpropertychange",lm)):e==="focusout"&&om()}function qS(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Gl(Ro)}function YS(e,n){if(e==="click")return Gl(n)}function ZS(e,n){if(e==="input"||e==="change")return Gl(n)}function QS(e,n){return e===n&&(e!==0||1/e===1/n)||e!==e&&n!==n}var Jn=typeof Object.is=="function"?Object.is:QS;function Co(e,n){if(Jn(e,n))return!0;if(typeof e!="object"||e===null||typeof n!="object"||n===null)return!1;var a=Object.keys(e),s=Object.keys(n);if(a.length!==s.length)return!1;for(s=0;s<a.length;s++){var u=a[s];if(!je.call(n,u)||!Jn(e[u],n[u]))return!1}return!0}function cf(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function um(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function cm(e,n){var a=um(e);e=0;for(var s;a;){if(a.nodeType===3){if(s=e+a.textContent.length,e<=n&&s>=n)return{node:a,offset:n-e};e=s}e:{for(;a;){if(a.nextSibling){a=a.nextSibling;break e}a=a.parentNode}a=void 0}a=um(a)}}function fm(e,n){return e&&n?e===n?!0:e&&e.nodeType===3?!1:n&&n.nodeType===3?fm(e,n.parentNode):"contains"in e?e.contains(n):e.compareDocumentPosition?!!(e.compareDocumentPosition(n)&16):!1:!1}function hm(e){e=e!=null&&e.ownerDocument!=null&&e.ownerDocument.defaultView!=null?e.ownerDocument.defaultView:window;for(var n=cf(e.document);n instanceof e.HTMLIFrameElement;){try{var a=typeof n.contentWindow.location.href=="string"}catch{a=!1}if(a)e=n.contentWindow;else break;n=cf(e.document)}return n}function ff(e){var n=e&&e.nodeName&&e.nodeName.toLowerCase();return n&&(n==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||n==="textarea"||e.contentEditable==="true")}var KS=na&&"documentMode"in document&&11>=document.documentMode,rs=null,hf=null,Do=null,df=!1;function dm(e,n,a){var s=a.window===a?a.document:a.nodeType===9?a:a.ownerDocument;df||rs==null||rs!==cf(s)||(s=rs,"selectionStart"in s&&ff(s)?s={start:s.selectionStart,end:s.selectionEnd}:(s=(s.ownerDocument&&s.ownerDocument.defaultView||window).getSelection(),s={anchorNode:s.anchorNode,anchorOffset:s.anchorOffset,focusNode:s.focusNode,focusOffset:s.focusOffset}),Do&&Co(Do,s)||(Do=s,s=Gu(hf,"onSelect"),0<s.length&&(n=new Fl("onSelect","select",null,n,a),e.push({event:n,listeners:s}),n.target=rs)))}function vr(e,n){var a={};return a[e.toLowerCase()]=n.toLowerCase(),a["Webkit"+e]="webkit"+n,a["Moz"+e]="moz"+n,a}var ss={animationend:vr("Animation","AnimationEnd"),animationiteration:vr("Animation","AnimationIteration"),animationstart:vr("Animation","AnimationStart"),transitionrun:vr("Transition","TransitionRun"),transitionstart:vr("Transition","TransitionStart"),transitioncancel:vr("Transition","TransitionCancel"),transitionend:vr("Transition","TransitionEnd")},pf={},pm={};na&&(pm=document.createElement("div").style,"AnimationEvent"in window||(delete ss.animationend.animation,delete ss.animationiteration.animation,delete ss.animationstart.animation),"TransitionEvent"in window||delete ss.transitionend.transition);function _r(e){if(pf[e])return pf[e];if(!ss[e])return e;var n=ss[e],a;for(a in n)if(n.hasOwnProperty(a)&&a in pm)return pf[e]=n[a];return e}var mm=_r("animationend"),gm=_r("animationiteration"),vm=_r("animationstart"),JS=_r("transitionrun"),$S=_r("transitionstart"),eM=_r("transitioncancel"),_m=_r("transitionend"),ym=new Map,mf="abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");mf.push("scrollEnd");function Ei(e,n){ym.set(e,n),gr(n,[e])}var tM=0;function ia(e,n){if(e.name!=null&&e.name!=="auto")return e.name;if(n.autoName!==null)return n.autoName;e=wi.identifierPrefix;var a=tM++;return e="_"+e+"t_"+a.toString(32)+"_",n.autoName=e}function xm(e){if(e==null||typeof e=="string")return e;var n=null,a=As;if(a!==null)for(var s=0;s<a.length;s++){var u=e[a[s]];if(u!=null){if(u==="none")return"none";n=n==null?u:n+(" "+u)}}return n??e.default}function aa(e,n){return e=xm(e),n=xm(n),n==null?e==="auto"?null:e:n==="auto"?null:n}var Vl=typeof reportError=="function"?reportError:function(e){if(typeof window=="object"&&typeof window.ErrorEvent=="function"){var n=new window.ErrorEvent("error",{bubbles:!0,cancelable:!0,message:typeof e=="object"&&e!==null&&typeof e.message=="string"?String(e.message):String(e),error:e});if(!window.dispatchEvent(n))return}else if(typeof process=="object"&&typeof process.emit=="function"){process.emit("uncaughtException",e);return}console.error(e)},ui=[],os=0,gf=0;function jl(){for(var e=os,n=gf=os=0;n<e;){var a=ui[n];ui[n++]=null;var s=ui[n];ui[n++]=null;var u=ui[n];ui[n++]=null;var f=ui[n];if(ui[n++]=null,s!==null&&u!==null){var y=s.pending;y===null?u.next=u:(u.next=y.next,y.next=u),s.pending=u}f!==0&&Sm(a,u,f)}}function kl(e,n,a,s){ui[os++]=e,ui[os++]=n,ui[os++]=a,ui[os++]=s,gf|=s,e.lanes|=s,e=e.alternate,e!==null&&(e.lanes|=s)}function vf(e,n,a,s){return kl(e,n,a,s),Xl(e)}function yr(e,n){return kl(e,null,null,n),Xl(e)}function Sm(e,n,a){e.lanes|=a;var s=e.alternate;s!==null&&(s.lanes|=a);for(var u=!1,f=e.return;f!==null;)f.childLanes|=a,s=f.alternate,s!==null&&(s.childLanes|=a),f.tag===22&&(e=f.stateNode,e===null||e._visibility&1||(u=!0)),e=f,f=f.return;return e.tag===3?(f=e.stateNode,u&&n!==null&&(u=31-Dn(a),e=f.hiddenUpdates,s=e[u],s===null?e[u]=[n]:s.push(n),n.lane=a|536870912),f):null}function Xl(e){if(50<Jo)throw Jo=0,Ou=null,Error(r(185));for(var n=e.return;n!==null;)e=n,n=e.return;return e.tag===3?e.stateNode:null}var ls={};function nM(e,n,a,s){this.tag=e,this.key=a,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.refCleanup=this.ref=null,this.pendingProps=n,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=s,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function Xn(e,n,a,s){return new nM(e,n,a,s)}function _f(e){return e=e.prototype,!(!e||!e.isReactComponent)}function ra(e,n){var a=e.alternate;return a===null?(a=Xn(e.tag,n,e.key,e.mode),a.elementType=e.elementType,a.type=e.type,a.stateNode=e.stateNode,a.alternate=e,e.alternate=a):(a.pendingProps=n,a.type=e.type,a.flags=0,a.subtreeFlags=0,a.deletions=null),a.flags=e.flags&1206910976,a.childLanes=e.childLanes,a.lanes=e.lanes,a.child=e.child,a.memoizedProps=e.memoizedProps,a.memoizedState=e.memoizedState,a.updateQueue=e.updateQueue,n=e.dependencies,a.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext},a.sibling=e.sibling,a.index=e.index,a.ref=e.ref,a.refCleanup=e.refCleanup,a}function Mm(e,n){e.flags&=1206910978;var a=e.alternate;return a===null?(e.childLanes=0,e.lanes=n,e.child=null,e.subtreeFlags=0,e.memoizedProps=null,e.memoizedState=null,e.updateQueue=null,e.dependencies=null,e.stateNode=null):(e.childLanes=a.childLanes,e.lanes=a.lanes,e.child=a.child,e.subtreeFlags=0,e.deletions=null,e.memoizedProps=a.memoizedProps,e.memoizedState=a.memoizedState,e.updateQueue=a.updateQueue,e.type=a.type,n=a.dependencies,e.dependencies=n===null?null:{lanes:n.lanes,firstContext:n.firstContext}),e}function Wl(e,n,a,s,u,f){var y=0;if(s=e,typeof s=="function")_f(s)&&(y=1);else if(typeof s=="string")y=DE(e,a,$e.current)?26:e==="html"||e==="head"||e==="body"?27:5;else e:switch(s){case re:return e=Xn(31,a,n,u),e.elementType=re,e.lanes=f,e;case he:return xr(a.children,u,f,n);case oe:y=8,u|=24;break;case W:return e=Xn(12,a,n,u|2),e.elementType=W,e.lanes=f,e;case Y:return e=Xn(13,a,n,u),e.elementType=Y,e.lanes=f,e;case ee:return e=Xn(19,a,n,u),e.elementType=ee,e.lanes=f,e;case se:case L:return e=u|32,e=Xn(30,a,n,e),e.elementType=L,e.lanes=f,e.stateNode={autoName:null,paired:null,clones:null,ref:null},e;default:if(typeof s=="object"&&s!==null)switch(s.$$typeof){case $:y=10;break e;case ie:y=9;break e;case X:y=11;break e;case xe:y=14;break e;case fe:y=16,s=null;break e}y=29,a=Error(r(130,e===null?"null":typeof e,"")),s=null}return n=Xn(y,a,n,u),n.elementType=e,n.type=s,n.lanes=f,n}function xr(e,n,a,s){return e=Xn(7,e,s,n),e.lanes=a,e}function yf(e,n,a){return e=Xn(6,e,null,n),e.lanes=a,e}function Em(e){var n=Xn(18,null,null,0);return n.stateNode=e,n}function xf(e,n,a){return n=Xn(4,e.children!==null?e.children:[],e.key,n),n.lanes=a,n.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},n}var bm=new WeakMap;function ci(e,n){if(typeof e=="object"&&e!==null){var a=bm.get(e);return a!==void 0?a:(n={value:e,source:n,stack:we(n)},bm.set(e,n),n)}return{value:e,source:n,stack:we(n)}}var us=[],cs=0,ql=null,Lo=0,fi=[],hi=0,Oa=null,Bi=1,Fi="";function sa(e,n){us[cs++]=Lo,us[cs++]=ql,ql=e,Lo=n}function Tm(e,n,a){fi[hi++]=Bi,fi[hi++]=Fi,fi[hi++]=Oa,Oa=e;var s=Bi;e=Fi;var u=32-Dn(s)-1;s&=~(1<<u),a+=1;var f=32-Dn(n)+u;if(30<f){var y=u-u%5;f=(s&(1<<y)-1).toString(32),s>>=y,u-=y,Bi=1<<32-Dn(n)+u|a<<u|s,Fi=f+e}else Bi=1<<f|a<<u|s,Fi=e}function Yl(e){e.return!==null&&(sa(e,1),Tm(e,1,0))}function Sf(e){for(;e===ql;)ql=us[--cs],us[cs]=null,Lo=us[--cs],us[cs]=null;for(;e===Oa;)Oa=fi[--hi],fi[hi]=null,Fi=fi[--hi],fi[hi]=null,Bi=fi[--hi],fi[hi]=null}function Am(e,n){fi[hi++]=Bi,fi[hi++]=Fi,fi[hi++]=Oa,Bi=n.id,Fi=n.overflow,Oa=e}var yn=null,Gt=null,mt=!1,Pa=null,di=!1,Mf=Error(r(519));function za(e){var n=Error(r(418,1<arguments.length&&arguments[1]!==void 0&&arguments[1]?"text":"HTML",""));throw Uo(ci(n,e)),Mf}function wm(e){var n=e.stateNode,a=e.type,s=e.memoizedProps;switch(n[Dt]=e,n[qt]=s,a){case"dialog":yt("cancel",n),yt("close",n);break;case"iframe":case"object":case"embed":yt("load",n);break;case"video":case"audio":for(a=0;a<el.length;a++)yt(el[a],n);break;case"source":yt("error",n);break;case"img":case"image":case"link":yt("error",n),yt("load",n);break;case"details":yt("toggle",n);break;case"input":yt("invalid",n),Fp(n,s.value,s.defaultValue,s.checked,s.defaultChecked,s.type,s.name,!0);break;case"select":yt("invalid",n);break;case"textarea":yt("invalid",n),Gp(n,s.value,s.defaultValue,s.children)}a=s.children,typeof a!="string"&&typeof a!="number"&&typeof a!="bigint"||n.textContent===""+a||s.suppressHydrationWarning===!0||Yv(n.textContent,a)?(s.popover!=null&&(yt("beforetoggle",n),yt("toggle",n)),s.onScroll!=null&&yt("scroll",n),s.onScrollEnd!=null&&yt("scrollend",n),s.onClick!=null&&(n.onclick=Ii),n=!0):n=!1,n||za(e,!0)}function Zl(e){for(yn=e.return;yn;)switch(yn.tag){case 5:case 31:case 13:di=!1;return;case 27:case 3:di=!0;return;default:yn=yn.return}}function fs(e){if(e!==yn)return!1;if(!mt)return Zl(e),mt=!0,!1;var n=e.tag,a;if((a=n!==3&&n!==27)&&((a=n===5)&&(a=e.type,a=!(a!=="form"&&a!=="button")||Jh(e.type,e.memoizedProps)),a=!a),a&&Gt&&za(e),Zl(e),n===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(r(317));Gt=d0(e)}else if(n===31){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(r(317));Gt=d0(e)}else n===27?(n=Gt,Ja(e.type)?(e=od,od=null,Gt=e):Gt=n):Gt=yn?mi(e.stateNode.nextSibling):null;return!0}function Sr(){Gt=yn=null,mt=!1}function Ef(){var e=Pa;return e!==null&&(Yn===null?Yn=e:Yn.push.apply(Yn,e),Pa=null),e}function Uo(e){Pa===null?Pa=[e]:Pa.push(e)}var bf=De(null),Mr=null,oa=null;function Ia(e,n,a){Be(bf,n._currentValue),n._currentValue=a}function la(e){e._currentValue=bf.current,Ke(bf)}function Ql(e,n,a){for(;e!==null;){var s=e.alternate;if((e.childLanes&n)!==n?(e.childLanes|=n,s!==null&&(s.childLanes|=n)):s!==null&&(s.childLanes&n)!==n&&(s.childLanes|=n),e===a)break;e=e.return}}function Tf(e,n,a,s){var u=e.child;for(u!==null&&(u.return=e);u!==null;){var f=u.dependencies;if(f!==null){var y=u.child;f=f.firstContext;e:for(;f!==null;){var E=f;f=u;for(var I=0;I<n.length;I++)if(E.context===n[I]){f.lanes|=a,E=f.alternate,E!==null&&(E.lanes|=a),Ql(f.return,a,e),s||(y=null);break e}f=E.next}}else if(u.tag===18){if(y=u.return,y===null)throw Error(r(341));y.lanes|=a,f=y.alternate,f!==null&&(f.lanes|=a),Ql(y,a,e),y=null}else u.tag===13&&u.memoizedState!==null&&u.memoizedState.dehydrated===null?(u.lanes|=a,y=u.alternate,y!==null&&(y.lanes|=a),Ql(u.return,a,e),y=u.child,y=y!==null?y.sibling:null):y=u.child;if(y!==null)y.return=u;else for(y=u;y!==null;){if(y===e){y=null;break}if(u=y.sibling,u!==null){u.return=y.return,y=u;break}y=y.return}u=y}}function Er(e,n,a,s){e=null;for(var u=n,f=!1;u!==null;){if(!f){if((u.flags&524288)!==0)f=!0;else if((u.flags&262144)!==0)break}if(u.tag===10){var y=u.alternate;if(y===null)throw Error(r(387));if(y=y.memoizedProps,y!==null){var E=u.type;Jn(u.pendingProps.value,y.value)||(e!==null?e.push(E):e=[E])}}else if(u===Kt.current){if(y=u.alternate,y===null)throw Error(r(387));y.memoizedState.memoizedState!==u.memoizedState.memoizedState&&(e!==null?e.push(zs):e=[zs])}u=u.return}return e!==null&&Tf(n,e,a,s),n.flags|=262144,e!==null}function Kl(e){for(e=e.firstContext;e!==null;){if(!Jn(e.context._currentValue,e.memoizedValue))return!0;e=e.next}return!1}function br(e){Mr=e,oa=null,e=e.dependencies,e!==null&&(e.firstContext=null)}function En(e){return Rm(Mr,e)}function Jl(e,n){return Mr===null&&br(e),Rm(e,n)}function Rm(e,n){var a=n._currentValue;if(n={context:n,memoizedValue:a,next:null},oa===null){if(e===null)throw Error(r(308));oa=n,e.dependencies={lanes:0,firstContext:n},e.flags|=524288}else oa=oa.next=n;return a}var iM=typeof AbortController<"u"?AbortController:function(){var e=[],n=this.signal={aborted:!1,addEventListener:function(a,s){e.push(s)}};this.abort=function(){n.aborted=!0,e.forEach(function(a){return a()})}},aM=o.unstable_scheduleCallback,rM=o.unstable_NormalPriority,cn={$$typeof:$,Consumer:null,Provider:null,_currentValue:null,_currentValue2:null,_threadCount:0};function Af(){return{controller:new iM,data:new Map,refCount:0}}function No(e){e.refCount--,e.refCount===0&&aM(rM,function(){e.controller.abort()})}function Cm(e,n){if((e.pendingLanes&4194048)!==0){var a=e.transitionTypes;for(a===null&&(a=e.transitionTypes=[]),e=0;e<n.length;e++){var s=n[e];a.indexOf(s)===-1&&a.push(s)}}}var Oo=null;function sM(e){var n=e.transitionTypes;return e.transitionTypes=null,n}var Po=null,wf=0,Tr=0,hs=null;function oM(e,n){if(Po===null){var a=Po=[];wf=0,Tr=jh(),hs={status:"pending",value:void 0,then:function(s){a.push(s)}}}return wf++,n.then(Dm,Dm),n}function Dm(){if(--wf===0&&(Oo=null,Po!==null)){hs!==null&&(hs.status="fulfilled");var e=Po;Po=null,Tr=0,hs=null;for(var n=0;n<e.length;n++)(0,e[n])()}}function lM(e,n){var a=[],s={status:"pending",value:null,reason:null,then:function(u){a.push(u)}};return e.then(function(){s.status="fulfilled",s.value=n;for(var u=0;u<a.length;u++)(0,a[u])(n)},function(u){for(s.status="rejected",s.reason=u,u=0;u<a.length;u++)(0,a[u])(void 0)}),s}var Lm=Ae.S;Ae.S=function(e,n){if(Ev=V(),typeof n=="object"&&n!==null&&typeof n.then=="function"&&oM(e,n),Oo!==null)for(var a=Ds;a!==null;)Cm(a,Oo),a=a.next;if(a=e.types,a!==null){for(var s=Ds;s!==null;)Cm(s,a),s=s.next;if(Tr!==0){s=Oo,s===null&&(s=Oo=[]);for(var u=0;u<a.length;u++){var f=a[u];s.indexOf(f)===-1&&s.push(f)}}}Lm!==null&&Lm(e,n)};var Ar=De(null);function Rf(){var e=Ar.current;return e!==null?e:Ft.pooledCache}function $l(e,n){n===null?Be(Ar,Ar.current):Be(Ar,n.pool)}function Um(){var e=Rf();return e===null?null:{parent:cn._currentValue,pool:e}}var ds=Error(r(460)),Cf=Error(r(474)),eu=Error(r(542)),tu={then:function(){}};function Nm(e){return e=e.status,e==="fulfilled"||e==="rejected"}function Om(e,n,a){switch(a=e[a],a===void 0?e.push(n):a!==n&&(n.then(Ii,Ii),n=a),n.status){case"fulfilled":return n.value;case"rejected":throw e=n.reason,zm(e),e===void 0&&!("reason"in n)?Error(r(600)):e;default:if(typeof n.status=="string")n.then(Ii,Ii);else{if(e=Ft,e!==null&&100<e.shellSuspendCounter)throw Error(r(482));e=n,e.status="pending",e.then(function(s){if(n.status==="pending"){var u=n;u.status="fulfilled",u.value=s}},function(s){if(n.status==="pending"){var u=n;u.status="rejected",u.reason=s}})}switch(n.status){case"fulfilled":return n.value;case"rejected":throw e=n.reason,zm(e),e}throw Rr=n,ds}}function wr(e){try{var n=e._init;return n(e._payload)}catch(a){throw a!==null&&typeof a=="object"&&typeof a.then=="function"?(Rr=a,ds):a}}var Rr=null;function Pm(){if(Rr===null)throw Error(r(459));var e=Rr;return Rr=null,e}function zm(e){if(e===ds||e===eu)throw Error(r(483))}var ps=null,zo=0;function nu(e){var n=zo;return zo+=1,ps===null&&(ps=[]),Om(ps,e,n)}function Ba(e,n){n=n.props.ref,e.ref=n!==void 0?n:null}function iu(e,n){throw n.$$typeof===J?Error(r(525)):(e=Object.prototype.toString.call(n),Error(r(31,e==="[object Object]"?"object with keys {"+Object.keys(n).join(", ")+"}":e)))}function Im(e){function n(Z,G){if(e){var ne=Z.deletions;ne===null?(Z.deletions=[G],Z.flags|=16):ne.push(G)}}function a(Z,G){if(!e)return null;for(;G!==null;)n(Z,G),G=G.sibling;return null}function s(Z){for(var G=new Map;Z!==null;)Z.key===null?G.set(Z.index,Z):G.set(Z.key,Z),Z=Z.sibling;return G}function u(Z,G){return Z=ra(Z,G),Z.index=0,Z.sibling=null,Z}function f(Z,G,ne){return Z.index=ne,e?(ne=Z.alternate,ne!==null?(ne=ne.index,ne<G?(Z.flags|=2,G):ne):(Z.flags|=134217730,G)):(Z.flags|=1048576,G)}function y(Z){return e&&Z.alternate===null&&(Z.flags|=134217730),Z}function E(Z,G,ne,Me){return G===null||G.tag!==6?(G=yf(ne,Z.mode,Me),G.return=Z,G):(G=u(G,ne),G.return=Z,G)}function I(Z,G,ne,Me){var We=ne.type;return We===he?(Z=le(Z,G,ne.props.children,Me,ne.key),Ba(Z,ne),Z):G!==null&&(G.elementType===We||typeof We=="object"&&We!==null&&We.$$typeof===fe&&wr(We)===G.type)?(G=u(G,ne.props),Ba(G,ne),G.return=Z,G):(G=Wl(ne.type,ne.key,ne.props,null,Z.mode,Me),Ba(G,ne),G.return=Z,G)}function Q(Z,G,ne,Me){return G===null||G.tag!==4||G.stateNode.containerInfo!==ne.containerInfo||G.stateNode.implementation!==ne.implementation?(G=xf(ne,Z.mode,Me),G.return=Z,G):(G=u(G,ne.children||[]),G.return=Z,G)}function le(Z,G,ne,Me,We){return G===null||G.tag!==7?(G=xr(ne,Z.mode,Me,We),G.return=Z,G):(G=u(G,ne),G.return=Z,G)}function Ee(Z,G,ne){if(typeof G=="string"&&G!==""||typeof G=="number"||typeof G=="bigint")return G=yf(""+G,Z.mode,ne),G.return=Z,G;if(typeof G=="object"&&G!==null){switch(G.$$typeof){case R:return ne=Wl(G.type,G.key,G.props,null,Z.mode,ne),Ba(ne,G),ne.return=Z,ne;case N:return G=xf(G,Z.mode,ne),G.return=Z,G;case fe:return G=wr(G),Ee(Z,G,ne)}if(He(G)||k(G))return G=xr(G,Z.mode,ne,null),G.return=Z,G;if(typeof G.then=="function")return Ee(Z,nu(G),ne);if(G.$$typeof===$)return Ee(Z,Jl(Z,G),ne);iu(Z,G)}return null}function q(Z,G,ne,Me){var We=G!==null?G.key:null;if(typeof ne=="string"&&ne!==""||typeof ne=="number"||typeof ne=="bigint")return We!==null?null:E(Z,G,""+ne,Me);if(typeof ne=="object"&&ne!==null){switch(ne.$$typeof){case R:return ne.key===We?I(Z,G,ne,Me):null;case N:return ne.key===We?Q(Z,G,ne,Me):null;case fe:return ne=wr(ne),q(Z,G,ne,Me)}if(He(ne)||k(ne))return We!==null?null:le(Z,G,ne,Me,null);if(typeof ne.then=="function")return q(Z,G,nu(ne),Me);if(ne.$$typeof===$)return q(Z,G,Jl(Z,ne),Me);iu(Z,ne)}return null}function ae(Z,G,ne,Me,We){if(typeof Me=="string"&&Me!==""||typeof Me=="number"||typeof Me=="bigint")return Z=Z.get(ne)||null,E(G,Z,""+Me,We);if(typeof Me=="object"&&Me!==null){switch(Me.$$typeof){case R:return Z=Z.get(Me.key===null?ne:Me.key)||null,I(G,Z,Me,We);case N:return Z=Z.get(Me.key===null?ne:Me.key)||null,Q(G,Z,Me,We);case fe:return Me=wr(Me),ae(Z,G,ne,Me,We)}if(He(Me)||k(Me))return Z=Z.get(ne)||null,le(G,Z,Me,We,null);if(typeof Me.then=="function")return ae(Z,G,ne,nu(Me),We);if(Me.$$typeof===$)return ae(Z,G,ne,Jl(G,Me),We);iu(G,Me)}return null}function Ge(Z,G,ne,Me){for(var We=null,St=null,Je=G,nt=G=0,dn=null;Je!==null&&nt<ne.length;nt++){Je.index>nt?(dn=Je,Je=null):dn=Je.sibling;var Mt=q(Z,Je,ne[nt],Me);if(Mt===null){Je===null&&(Je=dn);break}e&&Je&&Mt.alternate===null&&n(Z,Je),G=f(Mt,G,nt),St===null?We=Mt:St.sibling=Mt,St=Mt,Je=dn}if(nt===ne.length)return a(Z,Je),mt&&sa(Z,nt),We;if(Je===null){for(;nt<ne.length;nt++)Je=Ee(Z,ne[nt],Me),Je!==null&&(G=f(Je,G,nt),St===null?We=Je:St.sibling=Je,St=Je);return mt&&sa(Z,nt),We}for(Je=s(Je);nt<ne.length;nt++)dn=ae(Je,Z,nt,ne[nt],Me),dn!==null&&(e&&(Mt=dn.alternate,Mt!==null&&Je.delete(Mt.key===null?nt:Mt.key)),G=f(dn,G,nt),St===null?We=dn:St.sibling=dn,St=dn);return e&&Je.forEach(function(ir){return n(Z,ir)}),mt&&sa(Z,nt),We}function Ze(Z,G,ne,Me){if(ne==null)throw Error(r(151));for(var We=null,St=null,Je=G,nt=G=0,dn=null,Mt=ne.next();Je!==null&&!Mt.done;nt++,Mt=ne.next()){Je.index>nt?(dn=Je,Je=null):dn=Je.sibling;var ir=q(Z,Je,Mt.value,Me);if(ir===null){Je===null&&(Je=dn);break}e&&Je&&ir.alternate===null&&n(Z,Je),G=f(ir,G,nt),St===null?We=ir:St.sibling=ir,St=ir,Je=dn}if(Mt.done)return a(Z,Je),mt&&sa(Z,nt),We;if(Je===null){for(;!Mt.done;nt++,Mt=ne.next())Mt=Ee(Z,Mt.value,Me),Mt!==null&&(G=f(Mt,G,nt),St===null?We=Mt:St.sibling=Mt,St=Mt);return mt&&sa(Z,nt),We}for(Je=s(Je);!Mt.done;nt++,Mt=ne.next())Mt=ae(Je,Z,nt,Mt.value,Me),Mt!==null&&(e&&(dn=Mt.alternate,dn!==null&&Je.delete(dn.key===null?nt:dn.key)),G=f(Mt,G,nt),St===null?We=Mt:St.sibling=Mt,St=Mt);return e&&Je.forEach(function(VE){return n(Z,VE)}),mt&&sa(Z,nt),We}function ut(Z,G,ne,Me){if(typeof ne=="object"&&ne!==null&&ne.type===he&&ne.key===null&&ne.props.ref===void 0&&(ne=ne.props.children),typeof ne=="object"&&ne!==null){switch(ne.$$typeof){case R:e:{for(var We=ne.key;G!==null;){if(G.key===We){if(We=ne.type,We===he){if(G.tag===7){a(Z,G.sibling),Me=u(G,ne.props.children),Ba(Me,ne),Me.return=Z,Z=Me;break e}}else if(G.elementType===We||typeof We=="object"&&We!==null&&We.$$typeof===fe&&wr(We)===G.type){a(Z,G.sibling),Me=u(G,ne.props),Ba(Me,ne),Me.return=Z,Z=Me;break e}a(Z,G);break}else n(Z,G);G=G.sibling}ne.type===he?(Me=xr(ne.props.children,Z.mode,Me,ne.key),Ba(Me,ne),Me.return=Z,Z=Me):(Me=Wl(ne.type,ne.key,ne.props,null,Z.mode,Me),Ba(Me,ne),Me.return=Z,Z=Me)}return y(Z);case N:e:{for(We=ne.key;G!==null;){if(G.key===We)if(G.tag===4&&G.stateNode.containerInfo===ne.containerInfo&&G.stateNode.implementation===ne.implementation){a(Z,G.sibling),Me=u(G,ne.children||[]),Me.return=Z,Z=Me;break e}else{a(Z,G);break}else n(Z,G);G=G.sibling}Me=xf(ne,Z.mode,Me),Me.return=Z,Z=Me}return y(Z);case fe:return ne=wr(ne),ut(Z,G,ne,Me)}if(He(ne))return Ge(Z,G,ne,Me);if(k(ne)){if(We=k(ne),typeof We!="function")throw Error(r(150));return ne=We.call(ne),Ze(Z,G,ne,Me)}if(typeof ne.then=="function")return ut(Z,G,nu(ne),Me);if(ne.$$typeof===$)return ut(Z,G,Jl(Z,ne),Me);iu(Z,ne)}return typeof ne=="string"&&ne!==""||typeof ne=="number"||typeof ne=="bigint"?(ne=""+ne,G!==null&&G.tag===6?(a(Z,G.sibling),Me=u(G,ne),Me.return=Z,Z=Me):(a(Z,G),Me=yf(ne,Z.mode,Me),Me.return=Z,Z=Me),y(Z)):a(Z,G)}return function(Z,G,ne,Me){try{zo=0;var We=ut(Z,G,ne,Me);return ps=null,We}catch(Je){if(Je===ds||Je===eu)throw Je;var St=Xn(29,Je,null,Z.mode);return St.lanes=Me,St.return=Z,St}finally{}}}var Cr=Im(!0),Bm=Im(!1),Fa=!1;function Df(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,lanes:0,hiddenCallbacks:null},callbacks:null}}function Lf(e,n){e=e.updateQueue,n.updateQueue===e&&(n.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,callbacks:null})}function Ha(e){return{lane:e,tag:0,payload:null,callback:null,next:null}}function Ga(e,n,a){var s=e.updateQueue;if(s===null)return null;if(s=s.shared,(Ct&2)!==0){var u=s.pending;return u===null?n.next=n:(n.next=u.next,u.next=n),s.pending=n,n=Xl(e),Sm(e,null,a),n}return kl(e,s,n,a),Xl(e)}function Io(e,n,a){if(n=n.updateQueue,n!==null&&(n=n.shared,(a&4194048)!==0)){var s=n.lanes;s&=e.pendingLanes,a|=s,n.lanes=a,it(e,a)}}function Uf(e,n){var a=e.updateQueue,s=e.alternate;if(s!==null&&(s=s.updateQueue,a===s)){var u=null,f=null;if(a=a.firstBaseUpdate,a!==null){do{var y={lane:a.lane,tag:a.tag,payload:a.payload,callback:null,next:null};f===null?u=f=y:f=f.next=y,a=a.next}while(a!==null);f===null?u=f=n:f=f.next=n}else u=f=n;a={baseState:s.baseState,firstBaseUpdate:u,lastBaseUpdate:f,shared:s.shared,callbacks:s.callbacks},e.updateQueue=a;return}e=a.lastBaseUpdate,e===null?a.firstBaseUpdate=n:e.next=n,a.lastBaseUpdate=n}var Nf=!1;function Bo(){if(Nf){var e=hs;if(e!==null)throw e}}function Fo(e,n,a,s){Nf=!1;var u=e.updateQueue;Fa=!1;var f=u.firstBaseUpdate,y=u.lastBaseUpdate,E=u.shared.pending;if(E!==null){u.shared.pending=null;var I=E,Q=I.next;I.next=null,y===null?f=Q:y.next=Q,y=I;var le=e.alternate;le!==null&&(le=le.updateQueue,E=le.lastBaseUpdate,E!==y&&(E===null?le.firstBaseUpdate=Q:E.next=Q,le.lastBaseUpdate=I))}if(f!==null){var Ee=u.baseState;y=0,le=Q=I=null,E=f;do{var q=E.lane&-536870913,ae=q!==E.lane;if(ae?(xt&q)===q:(s&q)===q){q!==0&&q===Tr&&(Nf=!0),le!==null&&(le=le.next={lane:0,tag:E.tag,payload:E.payload,callback:null,next:null});e:{var Ge=e,Ze=E;q=n;var ut=a;switch(Ze.tag){case 1:if(Ge=Ze.payload,typeof Ge=="function"){Ee=Ge.call(ut,Ee,q);break e}Ee=Ge;break e;case 3:Ge.flags=Ge.flags&-65537|128;case 0:if(Ge=Ze.payload,q=typeof Ge=="function"?Ge.call(ut,Ee,q):Ge,q==null)break e;Ee=C({},Ee,q);break e;case 2:Fa=!0}}q=E.callback,q!==null&&(e.flags|=64,ae&&(e.flags|=8192),ae=u.callbacks,ae===null?u.callbacks=[q]:ae.push(q))}else ae={lane:q,tag:E.tag,payload:E.payload,callback:E.callback,next:null},le===null?(Q=le=ae,I=Ee):le=le.next=ae,y|=q;if(E=E.next,E===null){if(E=u.shared.pending,E===null)break;ae=E,E=ae.next,ae.next=null,u.lastBaseUpdate=ae,u.shared.pending=null}}while(!0);le===null&&(I=Ee),u.baseState=I,u.firstBaseUpdate=Q,u.lastBaseUpdate=le,f===null&&(u.shared.lanes=0),Ya|=y,e.lanes=y,e.memoizedState=Ee}}function Fm(e,n){if(typeof e!="function")throw Error(r(191,e));e.call(n)}function Hm(e,n){var a=e.callbacks;if(a!==null)for(e.callbacks=null,e=0;e<a.length;e++)Fm(a[e],n)}var Va=De(null),au=De(0);function Gm(e,n){e=da,Be(au,e),Be(Va,n),da=e|n.baseLanes}function Of(){Be(au,da),Be(Va,Va.current)}function Pf(){da=au.current,Ke(Va),Ke(au)}var bn=De(null),Ln=null;function ja(e){var n=e.alternate;Be(Tn,Tn.current&1),Be(bn,e),Ln===null&&(n===null||Va.current!==null||n.memoizedState!==null)&&(Ln=e)}function zf(e){Be(Tn,Tn.current),Be(bn,e),Ln===null&&(Ln=e)}function Vm(e){e.tag===22?(Be(Tn,Tn.current),Be(bn,e),Ln===null&&(Ln=e)):ka()}function ka(){Be(Tn,Tn.current),Be(bn,bn.current)}function $n(e){Ke(bn),Ln===e&&(Ln=null),Ke(Tn)}var Tn=De(0);function Ho(e,n){Be(bn,bn.current),Be(Tn,n)}function If(e){Ke(Tn),Ke(bn),Ln===e&&(Ln=null)}function ru(e){for(var n=e;n!==null;){if(n.tag===13){var a=n.memoizedState;if(a!==null&&(a=a.dehydrated,a===null||rd(a)||sd(a)))return n}else if(n.tag===19&&n.memoizedProps.revealOrder!=="independent"){if((n.flags&128)!==0)return n}else if(n.child!==null){n.child.return=n,n=n.child;continue}if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return null;n=n.return}n.sibling.return=n.return,n=n.sibling}return null}var ua=0,lt=null,It=null,fn=null,su=!1,ms=!1,Dr=!1,ou=0,Go=0,gs=null,uM=0;function an(){throw Error(r(321))}function Bf(e,n){if(n===null)return!1;for(var a=0;a<n.length&&a<e.length;a++)if(!Jn(e[a],n[a]))return!1;return!0}function Ff(e,n,a,s,u,f){return ua=f,lt=n,n.memoizedState=null,n.updateQueue=null,n.lanes=0,Ae.H=e===null||e.memoizedState===null?Tg:Ag,Dr=!1,f=a(s,u),Dr=!1,ms&&(f=km(n,a,s,u)),jm(e),f}function jm(e){Ae.H=pu;var n=It!==null&&It.next!==null;if(ua=0,fn=It=lt=null,su=!1,Go=0,gs=null,n)throw Error(r(300));e===null||hn||(e=e.dependencies,e!==null&&Kl(e)&&(hn=!0))}function km(e,n,a,s){lt=e;var u=0;do{if(ms&&(gs=null),Go=0,ms=!1,25<=u)throw Error(r(301));if(u+=1,fn=It=null,e.updateQueue!=null){var f=e.updateQueue;f.lastEffect=null,f.events=null,f.stores=null,f.memoCache!=null&&(f.memoCache.index=0)}Ae.H=vM,f=n(a,s)}while(ms);return f}function cM(){var e=Ae.H,n=e.useState()[0];return n=typeof n.then=="function"?Vo(n):n,e=e.useState()[0],(It!==null?It.memoizedState:null)!==e&&(lt.flags|=1024),n}function Hf(){var e=ou!==0;return ou=0,e}function Gf(e,n,a){n.updateQueue=e.updateQueue,n.flags&=-2053,e.lanes&=~a}function Vf(e){if(su){for(e=e.memoizedState;e!==null;){var n=e.queue;n!==null&&(n.pending=null),e=e.next}su=!1}ua=0,fn=It=lt=null,ms=!1,Go=ou=0,gs=null}function Bn(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return fn===null?lt.memoizedState=fn=e:fn=fn.next=e,fn}function sn(){if(It===null){var e=lt.alternate;e=e!==null?e.memoizedState:null}else e=It.next;var n=fn===null?lt.memoizedState:fn.next;if(n!==null)fn=n,It=e;else{if(e===null)throw lt.alternate===null?Error(r(467)):Error(r(310));It=e,e={memoizedState:It.memoizedState,baseState:It.baseState,baseQueue:It.baseQueue,queue:It.queue,next:null},fn===null?lt.memoizedState=fn=e:fn=fn.next=e}return fn}function lu(){return{lastEffect:null,events:null,stores:null,memoCache:null}}function Vo(e){var n=Go;return Go+=1,gs===null&&(gs=[]),e=Om(gs,e,n),n=lt,(fn===null?n.memoizedState:fn.next)===null&&(n=n.alternate,Ae.H=n===null||n.memoizedState===null?Tg:Ag),e}function uu(e){if(e!==null&&typeof e=="object"){if(typeof e.then=="function")return Vo(e);if(e.$$typeof===K)return;if(e.$$typeof===$)return En(e)}throw Error(r(438,String(e)))}function jf(e){var n=null,a=lt.updateQueue;if(a!==null&&(n=a.memoCache),n==null){var s=lt.alternate;s!==null&&(s=s.updateQueue,s!==null&&(s=s.memoCache,s!=null&&(n={data:s.data.map(function(u){return u.slice()}),index:0})))}if(n==null&&(n={data:[],index:0}),a===null&&(a=lu(),lt.updateQueue=a),a.memoCache=n,a=n.data[n.index],a===void 0)for(a=n.data[n.index]=Array(e),s=0;s<e;s++)a[s]=Oe;return n.index++,a}function ca(e,n){return typeof n=="function"?n(e):n}function cu(e){var n=sn();return kf(n,It,e)}function kf(e,n,a){var s=e.queue;if(s===null)throw Error(r(311));s.lastRenderedReducer=a;var u=e.baseQueue,f=s.pending;if(f!==null){if(u!==null){var y=u.next;u.next=f.next,f.next=y}n.baseQueue=u=f,s.pending=null}if(f=e.baseState,u===null)e.memoizedState=f;else{n=u.next;var E=y=null,I=null,Q=n,le=!1;do{var Ee=Q.lane&-536870913;if(Ee!==Q.lane?(xt&Ee)===Ee:(ua&Ee)===Ee){var q=Q.revertLane;if(q===0)I!==null&&(I=I.next={lane:0,revertLane:0,gesture:null,action:Q.action,hasEagerState:Q.hasEagerState,eagerState:Q.eagerState,next:null}),Ee===Tr&&(le=!0);else if((ua&q)===q){Q=Q.next,q===Tr&&(le=!0);continue}else Ee={lane:0,revertLane:Q.revertLane,gesture:null,action:Q.action,hasEagerState:Q.hasEagerState,eagerState:Q.eagerState,next:null},I===null?(E=I=Ee,y=f):I=I.next=Ee,lt.lanes|=q,Ya|=q;Ee=Q.action,Dr&&a(f,Ee),f=Q.hasEagerState?Q.eagerState:a(f,Ee)}else q={lane:Ee,revertLane:Q.revertLane,gesture:Q.gesture,action:Q.action,hasEagerState:Q.hasEagerState,eagerState:Q.eagerState,next:null},I===null?(E=I=q,y=f):I=I.next=q,lt.lanes|=Ee,Ya|=Ee;Q=Q.next}while(Q!==null&&Q!==n);if(I===null?y=f:I.next=E,!Jn(f,e.memoizedState)&&(hn=!0,le&&(a=hs,a!==null)))throw a;e.memoizedState=f,e.baseState=y,e.baseQueue=I,s.lastRenderedState=f}return u===null&&(s.lanes=0),[e.memoizedState,s.dispatch]}function Xf(e){var n=sn(),a=n.queue;if(a===null)throw Error(r(311));a.lastRenderedReducer=e;var s=a.dispatch,u=a.pending,f=n.memoizedState;if(u!==null){a.pending=null;var y=u=u.next;do f=e(f,y.action),y=y.next;while(y!==u);Jn(f,n.memoizedState)||(hn=!0),n.memoizedState=f,n.baseQueue===null&&(n.baseState=f),a.lastRenderedState=f}return[f,s]}function Xm(e,n,a){var s=lt,u=sn(),f=mt;if(f){if(a===void 0)throw Error(r(407));a=a()}else a=n();var y=!Jn((It||u).memoizedState,a);if(y&&(u.memoizedState=a,hn=!0),u=u.queue,Yf(Ym.bind(null,s,u,e),[e]),e=u.getSnapshot!==n||y||fn!==null&&(fn.memoizedState.tag&1)!==0,vs(e?9:8,{destroy:void 0},qm.bind(null,s,u,a,n),null),e){if(s.flags|=2048,Ft===null)throw Error(r(349));f||(ua&127)!==0||Wm(s,n,a)}return a}function Wm(e,n,a){e.flags|=16384,e={getSnapshot:n,value:a},n=lt.updateQueue,n===null?(n=lu(),lt.updateQueue=n,n.stores=[e]):(a=n.stores,a===null?n.stores=[e]:a.push(e))}function qm(e,n,a,s){n.value=a,n.getSnapshot=s,Zm(n)&&Qm(e)}function Ym(e,n,a){return a(function(){Zm(n)&&Qm(e)})}function Zm(e){var n=e.getSnapshot;e=e.value;try{var a=n();return!Jn(e,a)}catch{return!0}}function Qm(e){var n=yr(e,2);n!==null&&Zn(n,e,2)}function Wf(e){var n=Bn();if(typeof e=="function"){var a=e;if(e=a(),Dr){Wt(!0);try{a()}finally{Wt(!1)}}}return n.memoizedState=n.baseState=e,n.queue={pending:null,lanes:0,dispatch:null,lastRenderedReducer:ca,lastRenderedState:e},n}function Km(e,n,a,s){return e.baseState=a,kf(e,It,typeof s=="function"?s:ca)}function fM(e,n,a,s,u){if(du(e))throw Error(r(485));if(e=n.action,e!==null){var f={payload:u,action:e,next:null,isTransition:!0,status:"pending",value:null,reason:null,listeners:[],then:function(y){f.listeners.push(y)}};Ae.T!==null?a(!0):f.isTransition=!1,s(f),a=n.pending,a===null?(f.next=n.pending=f,Jm(n,f)):(f.next=a.next,n.pending=a.next=f)}}function Jm(e,n){var a=n.action,s=n.payload,u=e.state;if(n.isTransition){var f=Ae.T,y={};y.types=f!==null?f.types:null,Ae.T=y;try{var E=a(u,s),I=Ae.S;I!==null&&I(y,E),$m(e,n,E)}catch(Q){qf(e,n,Q)}finally{f!==null&&y.types!==null&&(f.types=y.types),Ae.T=f}}else try{f=a(u,s),$m(e,n,f)}catch(Q){qf(e,n,Q)}}function $m(e,n,a){a!==null&&typeof a=="object"&&typeof a.then=="function"?a.then(function(s){eg(e,n,s)},function(s){return qf(e,n,s)}):eg(e,n,a)}function eg(e,n,a){n.status="fulfilled",n.value=a,tg(n),e.state=a,n=e.pending,n!==null&&(a=n.next,a===n?e.pending=null:(a=a.next,n.next=a,Jm(e,a)))}function qf(e,n,a){var s=e.pending;if(e.pending=null,s!==null){s=s.next;do n.status="rejected",n.reason=a,tg(n),n=n.next;while(n!==s)}e.action=null}function tg(e){e=e.listeners;for(var n=0;n<e.length;n++)(0,e[n])()}function ng(e,n){return n}function ig(e,n){if(mt){var a=Ft.formState;if(a!==null){e:{var s=lt;if(mt){if(Gt){t:{for(var u=Gt,f=di;u.nodeType!==8;){if(!f){u=null;break t}if(u=mi(u.nextSibling),u===null){u=null;break t}}f=u.data,u=f==="F!"||f==="F"?u:null}if(u){Gt=mi(u.nextSibling),s=u.data==="F!";break e}}za(s)}s=!1}s&&(n=a[0])}}return a=Bn(),a.memoizedState=a.baseState=n,s={pending:null,lanes:0,dispatch:null,lastRenderedReducer:ng,lastRenderedState:n},a.queue=s,a=Mg.bind(null,lt,s),s.dispatch=a,s=Wf(!1),f=$f.bind(null,lt,!1,s.queue),s=Bn(),u={state:n,dispatch:null,action:e,pending:null},s.queue=u,a=fM.bind(null,lt,u,f,a),u.dispatch=a,s.memoizedState=e,[n,a,!1]}function ag(e){var n=sn();return rg(n,It,e)}function rg(e,n,a){if(n=kf(e,n,ng)[0],e=cu(ca)[0],typeof n=="object"&&n!==null&&typeof n.then=="function")try{var s=Vo(n)}catch(y){throw y===ds?eu:y}else s=n;n=sn();var u=n.queue,f=u.dispatch;return a!==n.memoizedState&&(lt.flags|=2048,vs(9,{destroy:void 0},hM.bind(null,u,a),null)),[s,f,e]}function hM(e,n){e.action=n}function sg(e){var n=sn(),a=It;if(a!==null)return rg(n,a,e);sn(),n=n.memoizedState,a=sn();var s=a.queue.dispatch;return a.memoizedState=e,[n,s,!1]}function vs(e,n,a,s){return e={tag:e,create:a,deps:s,inst:n,next:null},n=lt.updateQueue,n===null&&(n=lu(),lt.updateQueue=n),a=n.lastEffect,a===null?n.lastEffect=e.next=e:(s=a.next,a.next=e,e.next=s,n.lastEffect=e),e}function og(){return sn().memoizedState}function fu(e,n,a,s){var u=Bn();lt.flags|=e,u.memoizedState=vs(1|n,{destroy:void 0},a,s===void 0?null:s)}function hu(e,n,a,s){var u=sn();s=s===void 0?null:s;var f=u.memoizedState.inst;It!==null&&s!==null&&Bf(s,It.memoizedState.deps)?u.memoizedState=vs(n,f,a,s):(lt.flags|=e,u.memoizedState=vs(1|n,f,a,s))}function lg(e,n){fu(8390656,8,e,n)}function Yf(e,n){hu(2048,8,e,n)}function dM(e){lt.flags|=4;var n=lt.updateQueue;if(n===null)n=lu(),lt.updateQueue=n,n.events=[e];else{var a=n.events;a===null?n.events=[e]:a.push(e)}}function ug(e){var n=sn().memoizedState;return dM({ref:n,nextImpl:e}),function(){if((Ct&2)!==0)throw Error(r(440));return n.impl.apply(void 0,arguments)}}function cg(e,n){return hu(4,2,e,n)}function fg(e,n){return hu(4,4,e,n)}function hg(e,n){if(typeof n=="function"){e=e();var a=n(e);return function(){typeof a=="function"?a():n(null)}}if(n!=null)return e=e(),n.current=e,function(){n.current=null}}function dg(e,n,a){a=a!=null?a.concat([e]):null,hu(4,4,hg.bind(null,n,e),a)}function Zf(){}function pg(e,n){var a=sn();n=n===void 0?null:n;var s=a.memoizedState;return n!==null&&Bf(n,s[1])?s[0]:(a.memoizedState=[e,n],e)}function mg(e,n){var a=sn();n=n===void 0?null:n;var s=a.memoizedState;if(n!==null&&Bf(n,s[1]))return s[0];if(s=e(),Dr){Wt(!0);try{e()}finally{Wt(!1)}}return a.memoizedState=[s,n],s}function Qf(e,n,a){return a===void 0||(ua&1073741824)!==0&&(xt&261930)===0?e.memoizedState=n:(e.memoizedState=a,e=Tv(),lt.lanes|=e,Ya|=e,a)}function gg(e,n,a,s){return Jn(a,n)?a:Va.current!==null?(e=Qf(e,a,s),Jn(e,n)||(hn=!0),e):(ua&106)===0||(ua&1073741824)!==0&&(xt&261930)===0?(hn=!0,e.memoizedState=a):(e=Tv(),lt.lanes|=e,Ya|=e,n)}function vg(e,n,a,s,u){var f=j.p;j.p=f!==0&&8>f?f:8;var y=Ae.T,E={};E.types=y!==null?y.types:null,Ae.T=E,$f(e,!1,n,a);try{var I=u(),Q=Ae.S;if(Q!==null&&Q(E,I),I!==null&&typeof I=="object"&&typeof I.then=="function"){var le=lM(I,s);jo(e,n,le,ii(e))}else jo(e,n,s,ii(e))}catch(Ee){jo(e,n,{then:function(){},status:"rejected",reason:Ee},ii())}finally{j.p=f,y!==null&&E.types!==null&&(y.types=E.types),Ae.T=y}}function pM(){}function Kf(e,n,a,s){if(e.tag!==5)throw Error(r(476));var u=_g(e).queue;vg(e,u,n,Re,a===null?pM:function(){return yg(e),a(s)})}function _g(e){var n=e.memoizedState;if(n!==null)return n;n={memoizedState:Re,baseState:Re,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ca,lastRenderedState:Re},next:null};var a={};return n.next={memoizedState:a,baseState:a,baseQueue:null,queue:{pending:null,lanes:0,dispatch:null,lastRenderedReducer:ca,lastRenderedState:a},next:null},e.memoizedState=n,e=e.alternate,e!==null&&(e.memoizedState=n),n}function yg(e){var n=_g(e);n.next===null&&(n=e.alternate.memoizedState),jo(e,n.next.queue,{},ii())}function Jf(){return En(zs)}function xg(){return sn().memoizedState}function Sg(){return sn().memoizedState}function mM(e){for(var n=e.return;n!==null;){switch(n.tag){case 24:case 3:var a=ii();e=Ha(a);var s=Ga(n,e,a);s!==null&&(Zn(s,n,a),Io(s,n,a)),n={cache:Af()},e.payload=n;return}n=n.return}}function gM(e,n,a){var s=ii();a={lane:s,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null},du(e)?Eg(n,a):(a=vf(e,n,a,s),a!==null&&(Zn(a,e,s),bg(a,n,s)))}function Mg(e,n,a){var s=ii();jo(e,n,a,s)}function jo(e,n,a,s){var u={lane:s,revertLane:0,gesture:null,action:a,hasEagerState:!1,eagerState:null,next:null};if(du(e))Eg(n,u);else{var f=e.alternate;if(e.lanes===0&&(f===null||f.lanes===0)&&(f=n.lastRenderedReducer,f!==null))try{var y=n.lastRenderedState,E=f(y,a);if(u.hasEagerState=!0,u.eagerState=E,Jn(E,y))return kl(e,n,u,0),Ft===null&&jl(),!1}catch{}finally{}if(a=vf(e,n,u,s),a!==null)return Zn(a,e,s),bg(a,n,s),!0}return!1}function $f(e,n,a,s){if(s={lane:2,revertLane:jh(),gesture:null,action:s,hasEagerState:!1,eagerState:null,next:null},du(e)){if(n)throw Error(r(479))}else n=vf(e,a,s,2),n!==null&&Zn(n,e,2)}function du(e){var n=e.alternate;return e===lt||n!==null&&n===lt}function Eg(e,n){ms=su=!0;var a=e.pending;a===null?n.next=n:(n.next=a.next,a.next=n),e.pending=n}function bg(e,n,a){if((a&4194048)!==0){var s=n.lanes;s&=e.pendingLanes,a|=s,n.lanes=a,it(e,a)}}var pu={readContext:En,use:uu,useCallback:an,useContext:an,useEffect:an,useImperativeHandle:an,useLayoutEffect:an,useInsertionEffect:an,useMemo:an,useReducer:an,useRef:an,useState:an,useDebugValue:an,useDeferredValue:an,useTransition:an,useSyncExternalStore:an,useId:an,useHostTransitionStatus:an,useFormState:an,useActionState:an,useOptimistic:an,useMemoCache:an,useCacheRefresh:an,useEffectEvent:an},Tg={readContext:En,use:uu,useCallback:function(e,n){return Bn().memoizedState=[e,n===void 0?null:n],e},useContext:En,useEffect:lg,useImperativeHandle:function(e,n,a){a=a!=null?a.concat([e]):null,fu(4194308,4,hg.bind(null,n,e),a)},useLayoutEffect:function(e,n){return fu(4194308,4,e,n)},useInsertionEffect:function(e,n){fu(4,2,e,n)},useMemo:function(e,n){var a=Bn();n=n===void 0?null:n;var s=e();if(Dr){Wt(!0);try{e()}finally{Wt(!1)}}return a.memoizedState=[s,n],s},useReducer:function(e,n,a){var s=Bn();if(a!==void 0){var u=a(n);if(Dr){Wt(!0);try{a(n)}finally{Wt(!1)}}}else u=n;return s.memoizedState=s.baseState=u,e={pending:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:u},s.queue=e,e=e.dispatch=gM.bind(null,lt,e),[s.memoizedState,e]},useRef:function(e){var n=Bn();return e={current:e},n.memoizedState=e},useState:function(e){e=Wf(e);var n=e.queue,a=Mg.bind(null,lt,n);return n.dispatch=a,[e.memoizedState,a]},useDebugValue:Zf,useDeferredValue:function(e,n){var a=Bn();return Qf(a,e,n)},useTransition:function(){var e=Wf(!1);return e=vg.bind(null,lt,e.queue,!0,!1),Bn().memoizedState=e,[!1,e]},useSyncExternalStore:function(e,n,a){var s=lt,u=Bn();if(mt){if(a===void 0)throw Error(r(407));a=a()}else{if(a=n(),Ft===null)throw Error(r(349));(xt&127)!==0||Wm(s,n,a)}u.memoizedState=a;var f={value:a,getSnapshot:n};return u.queue=f,lg(Ym.bind(null,s,f,e),[e]),s.flags|=2048,vs(9,{destroy:void 0},qm.bind(null,s,f,a,n),null),a},useId:function(){var e=Bn(),n=Ft.identifierPrefix;if(mt){var a=Fi,s=Bi;a=(s&~(1<<32-Dn(s)-1)).toString(32)+a,n="_"+n+"R_"+a,a=ou++,0<a&&(n+="H"+a.toString(32)),n+="_"}else a=uM++,n="_"+n+"r_"+a.toString(32)+"_";return e.memoizedState=n},useHostTransitionStatus:Jf,useFormState:ig,useActionState:ig,useOptimistic:function(e){var n=Bn();n.memoizedState=n.baseState=e;var a={pending:null,lanes:0,dispatch:null,lastRenderedReducer:null,lastRenderedState:null};return n.queue=a,n=$f.bind(null,lt,!0,a),a.dispatch=n,[e,n]},useMemoCache:jf,useCacheRefresh:function(){return Bn().memoizedState=mM.bind(null,lt)},useEffectEvent:function(e){var n=Bn(),a={impl:e};return n.memoizedState=a,function(){if((Ct&2)!==0)throw Error(r(440));return a.impl.apply(void 0,arguments)}}},Ag={readContext:En,use:uu,useCallback:pg,useContext:En,useEffect:Yf,useImperativeHandle:dg,useInsertionEffect:cg,useLayoutEffect:fg,useMemo:mg,useReducer:cu,useRef:og,useState:function(){return cu(ca)},useDebugValue:Zf,useDeferredValue:function(e,n){var a=sn();return gg(a,It.memoizedState,e,n)},useTransition:function(){var e=cu(ca)[0],n=sn().memoizedState;return[typeof e=="boolean"?e:Vo(e),n]},useSyncExternalStore:Xm,useId:xg,useHostTransitionStatus:Jf,useFormState:ag,useActionState:ag,useOptimistic:function(e,n){var a=sn();return Km(a,It,e,n)},useMemoCache:jf,useCacheRefresh:Sg,useEffectEvent:ug},vM={readContext:En,use:uu,useCallback:pg,useContext:En,useEffect:Yf,useImperativeHandle:dg,useInsertionEffect:cg,useLayoutEffect:fg,useMemo:mg,useReducer:Xf,useRef:og,useState:function(){return Xf(ca)},useDebugValue:Zf,useDeferredValue:function(e,n){var a=sn();return It===null?Qf(a,e,n):gg(a,It.memoizedState,e,n)},useTransition:function(){var e=Xf(ca)[0],n=sn().memoizedState;return[typeof e=="boolean"?e:Vo(e),n]},useSyncExternalStore:Xm,useId:xg,useHostTransitionStatus:Jf,useFormState:sg,useActionState:sg,useOptimistic:function(e,n){var a=sn();return It!==null?Km(a,It,e,n):(a.baseState=e,[e,a.queue.dispatch])},useMemoCache:jf,useCacheRefresh:Sg,useEffectEvent:ug};function eh(e,n,a,s){n=e.memoizedState,a=a(s,n),a=a==null?n:C({},n,a),e.memoizedState=a,e.lanes===0&&(e.updateQueue.baseState=a)}var th={enqueueSetState:function(e,n,a){e=e._reactInternals;var s=ii(),u=Ha(s);u.payload=n,a!=null&&(u.callback=a),n=Ga(e,u,s),n!==null&&(Zn(n,e,s),Io(n,e,s))},enqueueReplaceState:function(e,n,a){e=e._reactInternals;var s=ii(),u=Ha(s);u.tag=1,u.payload=n,a!=null&&(u.callback=a),n=Ga(e,u,s),n!==null&&(Zn(n,e,s),Io(n,e,s))},enqueueForceUpdate:function(e,n){e=e._reactInternals;var a=ii(),s=Ha(a);s.tag=2,n!=null&&(s.callback=n),n=Ga(e,s,a),n!==null&&(Zn(n,e,a),Io(n,e,a))}};function wg(e,n,a,s,u,f,y){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(s,f,y):n.prototype&&n.prototype.isPureReactComponent?!Co(a,s)||!Co(u,f):!0}function Rg(e,n,a,s){e=n.state,typeof n.componentWillReceiveProps=="function"&&n.componentWillReceiveProps(a,s),typeof n.UNSAFE_componentWillReceiveProps=="function"&&n.UNSAFE_componentWillReceiveProps(a,s),n.state!==e&&th.enqueueReplaceState(n,n.state,null)}function Lr(e,n){var a=n;if("ref"in n){a={};for(var s in n)s!=="ref"&&(a[s]=n[s])}if(e=e.defaultProps){a===n&&(a=C({},a));for(var u in e)a[u]===void 0&&(a[u]=e[u])}return a}function Cg(e){Vl(e)}function Dg(e){console.error(e)}function Lg(e){Vl(e)}function mu(e,n){try{var a=e.onUncaughtError;a(n.value,{componentStack:n.stack})}catch(s){setTimeout(function(){throw s})}}function Ug(e,n,a){try{var s=e.onCaughtError;s(a.value,{componentStack:a.stack,errorBoundary:n.tag===1?n.stateNode:null})}catch(u){setTimeout(function(){throw u})}}function nh(e,n,a){return a=Ha(a),a.tag=3,a.payload={element:null},a.callback=function(){mu(e,n)},a}function Ng(e){return e=Ha(e),e.tag=3,e}function Og(e,n,a,s){var u=a.type.getDerivedStateFromError;if(typeof u=="function"){var f=s.value;e.payload=function(){return u(f)},e.callback=function(){Ug(n,a,s)}}var y=a.stateNode;y!==null&&typeof y.componentDidCatch=="function"&&(e.callback=function(){Ug(n,a,s),typeof u!="function"&&(Za===null?Za=new Set([this]):Za.add(this));var E=s.stack;this.componentDidCatch(s.value,{componentStack:E!==null?E:""})})}function _M(e,n,a,s,u){if(a.flags|=32768,s!==null&&typeof s=="object"&&typeof s.then=="function"){if(n=a.alternate,n!==null&&Er(n,a,u,!0),a=bn.current,a!==null){switch(a.tag){case 31:case 13:case 19:return Ln===null?zu():a.alternate===null&&rn===0&&(rn=3),a.flags&=-257,a.flags|=65536,a.lanes=u,s===tu?a.flags|=16384:(n=a.updateQueue,n===null?a.updateQueue=new Set([s]):n.add(s),Hh(e,s,u)),!1;case 22:return a.flags|=65536,s===tu?a.flags|=16384:(n=a.updateQueue,n===null?(n={transitions:null,markerInstances:null,retryQueue:new Set([s])},a.updateQueue=n):(a=n.retryQueue,a===null?n.retryQueue=new Set([s]):a.add(s)),Hh(e,s,u)),!1}throw Error(r(435,a.tag))}return Hh(e,s,u),zu(),!1}if(mt)return n=bn.current,n!==null?((n.flags&65536)===0&&(n.flags|=256),n.flags|=65536,n.lanes=u,s!==Mf&&(e=Error(r(422),{cause:s}),Uo(ci(e,a)))):(s!==Mf&&(n=Error(r(423),{cause:s}),Uo(ci(n,a))),e=e.current.alternate,e.flags|=65536,u&=-u,e.lanes|=u,s=ci(s,a),u=nh(e.stateNode,s,u),Uf(e,u),rn!==4&&(rn=2)),!1;var f=Error(r(520),{cause:s});if(f=ci(f,a),Ko===null?Ko=[f]:Ko.push(f),rn!==4&&(rn=2),n===null)return!0;s=ci(s,a),a=n;do{switch(a.tag){case 3:return a.flags|=65536,e=u&-u,a.lanes|=e,e=nh(a.stateNode,s,e),Uf(a,e),!1;case 1:if(n=a.type,f=a.stateNode,(a.flags&128)===0&&(typeof n.getDerivedStateFromError=="function"||f!==null&&typeof f.componentDidCatch=="function"&&(Za===null||!Za.has(f))))return a.flags|=65536,u&=-u,a.lanes|=u,u=Ng(u),Og(u,e,a,s),Uf(a,u),!1;break;case 22:if(a.memoizedState!==null)return a.flags|=65536,!1}a=a.return}while(a!==null);return!1}var ih=Error(r(461)),hn=!1;function mn(e,n,a,s){n.child=e===null?Bm(n,null,a,s):Cr(n,e.child,a,s)}function Pg(e,n,a,s,u){a=a.render;var f=n.ref;if("ref"in s){var y={};for(var E in s)E!=="ref"&&(y[E]=s[E])}else y=s;return br(n),s=Ff(e,n,a,y,f,u),E=Hf(),e!==null&&!hn?(Gf(e,n,u),fa(e,n,u)):(mt&&E&&Yl(n),n.flags|=1,mn(e,n,s,u),n.child)}function zg(e,n,a,s,u){if(e===null){var f=a.type;return typeof f=="function"&&!_f(f)&&f.defaultProps===void 0&&a.compare===null?(n.tag=15,n.type=f,Ig(e,n,f,s,u)):(e=Wl(a.type,null,s,n,n.mode,u),e.ref=n.ref,e.return=n,n.child=e)}if(f=e.child,!fh(e,u)){var y=f.memoizedProps;if(a=a.compare,a=a!==null?a:Co,a(y,s)&&e.ref===n.ref)return fa(e,n,u)}return n.flags|=1,e=ra(f,s),e.ref=n.ref,e.return=n,n.child=e}function Ig(e,n,a,s,u){if(e!==null){var f=e.memoizedProps;if(Co(f,s)&&e.ref===n.ref)if(hn=!1,n.pendingProps=s=f,fh(e,u))(e.flags&131072)!==0&&(hn=!0);else return n.lanes=e.lanes,fa(e,n,u)}return ah(e,n,a,s,u)}function Bg(e,n,a,s){var u=s.children,f=e!==null?e.memoizedState:null;if(e===null&&n.stateNode===null&&(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),s.mode==="hidden"){if((n.flags&128)!==0){if(f=f!==null?f.baseLanes|a:a,e!==null){for(s=n.child=e.child,u=0;s!==null;)u=u|s.lanes|s.childLanes,s=s.sibling;s=u&~f}else s=0,n.child=null;return Fg(e,n,f,a,s)}if((a&536870912)!==0)n.memoizedState={baseLanes:0,cachePool:null},e!==null&&$l(n,f!==null?f.cachePool:null),f!==null?Gm(n,f):Of(),Vm(n);else return s=n.lanes=536870912,Fg(e,n,f!==null?f.baseLanes|a:a,a,s)}else f!==null?($l(n,f.cachePool),Gm(n,f),ka(),n.memoizedState=null):(e!==null&&$l(n,null),Of(),ka());return mn(e,n,u,a),n.child}function ko(e,n){return e!==null&&e.tag===22||n.stateNode!==null||(n.stateNode={_visibility:1,_pendingMarkers:null,_retryCache:null,_transitions:null}),n.sibling}function Fg(e,n,a,s,u){var f=Rf();return f=f===null?null:{parent:cn._currentValue,pool:f},n.memoizedState={baseLanes:a,cachePool:f},e!==null&&$l(n,null),Of(),Vm(n),e!==null&&Er(e,n,s,!0),n.childLanes=u,null}function gu(e,n){return n=vu({mode:n.mode,children:n.children},e.mode),n.ref=e.ref,e.child=n,n.return=e,n}function Hg(e,n,a){return Cr(n,e.child,null,a),e=gu(n,n.pendingProps),e.flags|=2,$n(n),n.memoizedState=null,e}function yM(e,n,a){var s=n.pendingProps,u=(n.flags&128)!==0;if(n.flags&=-129,e===null){if(mt){if(s.mode==="hidden")return e=gu(n,s),n.lanes=536870912,e.memoizedState={baseLanes:0,cachePool:null},ko(null,e);if(zf(n),(e=Gt)?(e=h0(e,di),e=e!==null&&e.data==="&"?e:null,e!==null&&(n.memoizedState={dehydrated:e,treeContext:Oa!==null?{id:Bi,overflow:Fi}:null,retryLane:536870912,hydrationErrors:null},a=Em(e),a.return=n,n.child=a,yn=n,Gt=null)):e=null,e===null)throw za(n);return n.lanes=536870912,null}return gu(n,s)}var f=e.memoizedState;if(f!==null){var y=f.dehydrated;if(zf(n),u)if(n.flags&256)n.flags&=-257,n=Hg(e,n,a);else if(n.memoizedState!==null)n.child=e.child,n.flags|=128,n=null;else throw Error(r(558));else if(hn||Er(e,n,a,!1),u=(a&e.childLanes)!==0,hn||u){if(Va.current===null){if(s=Ft,s!==null&&(y=at(s,a),y!==0&&y!==f.retryLane))throw f.retryLane=y,yr(e,y),Zn(s,e,y),ih;zu()}n=Hg(e,n,a)}else e=f.treeContext,Gt=mi(y.nextSibling),yn=n,mt=!0,Pa=null,di=!1,e!==null&&Am(n,e),n=gu(n,s),n.flags|=134221824;return n}return e=ra(e.child,{mode:s.mode,children:s.children}),e.ref=n.ref,n.child=e,e.return=n,e}function _s(e,n){var a=n.ref;if(a===null)e!==null&&e.ref!==null&&(n.flags|=4194816);else{if(typeof a!="function"&&typeof a!="object")throw Error(r(284));(e===null||e.ref!==a)&&(n.flags|=4194816)}}function ah(e,n,a,s,u){return br(n),a=Ff(e,n,a,s,void 0,u),s=Hf(),e!==null&&!hn?(Gf(e,n,u),fa(e,n,u)):(mt&&s&&Yl(n),n.flags|=1,mn(e,n,a,u),n.child)}function Gg(e,n,a,s,u,f){return br(n),n.updateQueue=null,a=km(n,s,a,u),jm(e),s=Hf(),e!==null&&!hn?(Gf(e,n,f),fa(e,n,f)):(mt&&s&&Yl(n),n.flags|=1,mn(e,n,a,f),n.child)}function Vg(e,n,a,s,u){if(br(n),n.stateNode===null){var f=ls,y=a.contextType;typeof y=="object"&&y!==null&&(f=En(y)),f=new a(s,f),n.memoizedState=f.state!==null&&f.state!==void 0?f.state:null,f.updater=th,n.stateNode=f,f._reactInternals=n,f=n.stateNode,f.props=s,f.state=n.memoizedState,f.refs={},Df(n),y=a.contextType,f.context=typeof y=="object"&&y!==null?En(y):ls,f.state=n.memoizedState,y=a.getDerivedStateFromProps,typeof y=="function"&&(eh(n,a,y,s),f.state=n.memoizedState),typeof a.getDerivedStateFromProps=="function"||typeof f.getSnapshotBeforeUpdate=="function"||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(y=f.state,typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount(),y!==f.state&&th.enqueueReplaceState(f,f.state,null),Fo(n,s,f,u),Bo(),f.state=n.memoizedState),typeof f.componentDidMount=="function"&&(n.flags|=4194308),s=!0}else if(e===null){f=n.stateNode;var E=n.memoizedProps,I=Lr(a,E);f.props=I;var Q=f.context,le=a.contextType;y=ls,typeof le=="object"&&le!==null&&(y=En(le));var Ee=a.getDerivedStateFromProps;le=typeof Ee=="function"||typeof f.getSnapshotBeforeUpdate=="function",E=n.pendingProps!==E,le||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(E||Q!==y)&&Rg(n,f,s,y),Fa=!1;var q=n.memoizedState;f.state=q,Fo(n,s,f,u),Bo(),Q=n.memoizedState,E||q!==Q||Fa?(typeof Ee=="function"&&(eh(n,a,Ee,s),Q=n.memoizedState),(I=Fa||wg(n,a,I,s,q,Q,y))?(le||typeof f.UNSAFE_componentWillMount!="function"&&typeof f.componentWillMount!="function"||(typeof f.componentWillMount=="function"&&f.componentWillMount(),typeof f.UNSAFE_componentWillMount=="function"&&f.UNSAFE_componentWillMount()),typeof f.componentDidMount=="function"&&(n.flags|=4194308)):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),n.memoizedProps=s,n.memoizedState=Q),f.props=s,f.state=Q,f.context=y,s=I):(typeof f.componentDidMount=="function"&&(n.flags|=4194308),s=!1)}else{f=n.stateNode,Lf(e,n),y=n.memoizedProps,le=Lr(a,y),f.props=le,Ee=n.pendingProps,q=f.context,Q=a.contextType,I=ls,typeof Q=="object"&&Q!==null&&(I=En(Q)),E=a.getDerivedStateFromProps,(Q=typeof E=="function"||typeof f.getSnapshotBeforeUpdate=="function")||typeof f.UNSAFE_componentWillReceiveProps!="function"&&typeof f.componentWillReceiveProps!="function"||(y!==Ee||q!==I)&&Rg(n,f,s,I),Fa=!1,q=n.memoizedState,f.state=q,Fo(n,s,f,u),Bo();var ae=n.memoizedState;y!==Ee||q!==ae||Fa||e!==null&&e.dependencies!==null&&Kl(e.dependencies)?(typeof E=="function"&&(eh(n,a,E,s),ae=n.memoizedState),(le=Fa||wg(n,a,le,s,q,ae,I)||e!==null&&e.dependencies!==null&&Kl(e.dependencies))?(Q||typeof f.UNSAFE_componentWillUpdate!="function"&&typeof f.componentWillUpdate!="function"||(typeof f.componentWillUpdate=="function"&&f.componentWillUpdate(s,ae,I),typeof f.UNSAFE_componentWillUpdate=="function"&&f.UNSAFE_componentWillUpdate(s,ae,I)),typeof f.componentDidUpdate=="function"&&(n.flags|=4),typeof f.getSnapshotBeforeUpdate=="function"&&(n.flags|=1024)):(typeof f.componentDidUpdate!="function"||y===e.memoizedProps&&q===e.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||y===e.memoizedProps&&q===e.memoizedState||(n.flags|=1024),n.memoizedProps=s,n.memoizedState=ae),f.props=s,f.state=ae,f.context=I,s=le):(typeof f.componentDidUpdate!="function"||y===e.memoizedProps&&q===e.memoizedState||(n.flags|=4),typeof f.getSnapshotBeforeUpdate!="function"||y===e.memoizedProps&&q===e.memoizedState||(n.flags|=1024),s=!1)}return f=s,_s(e,n),s=(n.flags&128)!==0,f||s?(f=n.stateNode,a=s&&typeof a.getDerivedStateFromError!="function"?null:f.render(),n.flags|=1,e!==null&&s?(n.child=Cr(n,e.child,null,u),n.child=Cr(n,null,a,u)):mn(e,n,a,u),n.memoizedState=f.state,e=n.child):e=fa(e,n,u),e}function jg(e,n,a,s){return Sr(),n.flags|=256,mn(e,n,a,s),n.child}var rh={dehydrated:null,treeContext:null,retryLane:0,hydrationErrors:null};function sh(e){return{baseLanes:e,cachePool:Um()}}function oh(e,n,a){return e=e!==null?e.childLanes&~a:0,n&&(e|=ni),e}function kg(e,n,a){var s=n.pendingProps,u=!1,f=(n.flags&128)!==0,y;if((y=f)||(y=e!==null&&e.memoizedState===null?!1:(Tn.current&2)!==0),y&&(u=!0,n.flags&=-129),y=(n.flags&32)!==0,n.flags&=-33,e===null){if(mt){if(u?ja(n):ka(),(e=Gt)?(e=h0(e,di),e=e!==null&&e.data!=="&"?e:null,e!==null&&(n.memoizedState={dehydrated:e,treeContext:Oa!==null?{id:Bi,overflow:Fi}:null,retryLane:536870912,hydrationErrors:null},a=Em(e),a.return=n,n.child=a,yn=n,Gt=null)):e=null,e===null)throw za(n);return sd(e)?n.lanes=32:n.lanes=536870912,null}return f=s.children,s=s.fallback,u?(ka(),u=n.mode,f=vu({mode:"hidden",children:f},u),s=xr(s,u,a,null),f.return=n,s.return=n,f.sibling=s,n.child=f,s=n.child,s.memoizedState=sh(a),s.childLanes=oh(e,y,a),n.memoizedState=rh,ko(null,s)):(ja(n),lh(n,f))}var E=e.memoizedState;if(E!==null){var I=E.dehydrated;if(I!==null)return xM(e,n,f,y,s,I,E,a)}return u?(ka(),u=s.fallback,f=n.mode,E=e.child,I=E.sibling,s=ra(E,{mode:"hidden",children:s.children}),s.subtreeFlags=E.subtreeFlags&1206910976,I!==null?u=ra(I,u):(u=xr(u,f,a,null),u.flags|=2),u.return=n,s.return=n,s.sibling=u,n.child=s,ko(null,s),s=n.child,u=e.child.memoizedState,u===null?u=sh(a):(f=u.cachePool,f!==null?(E=cn._currentValue,f=f.parent!==E?{parent:E,pool:E}:f):f=Um(),u={baseLanes:u.baseLanes|a,cachePool:f}),s.memoizedState=u,s.childLanes=oh(e,y,a),n.memoizedState=rh,ko(e.child,s)):(ja(n),a=e.child,e=a.sibling,a=ra(a,{mode:"visible",children:s.children}),a.return=n,a.sibling=null,e!==null&&(y=n.deletions,y===null?(n.deletions=[e],n.flags|=16):y.push(e)),n.child=a,n.memoizedState=null,a)}function lh(e,n){return n=vu({mode:"visible",children:n},e.mode),n.return=e,e.child=n}function vu(e,n){return e=Xn(22,e,null,n),e.lanes=0,e}function _u(e,n,a){return Cr(n,e.child,null,a),e=lh(n,n.pendingProps.children),e.flags|=2,n.memoizedState=null,e}function xM(e,n,a,s,u,f,y,E){if(a)return n.flags&256?(ja(n),n.flags&=-257,_u(e,n,E)):n.memoizedState!==null?(ka(),n.child=e.child,n.flags|=128,null):(ka(),f=u.fallback,y=n.mode,u=vu({mode:"visible",children:u.children},y),f=xr(f,y,E,null),f.flags|=2,u.return=n,f.return=n,u.sibling=f,n.child=u,Cr(n,e.child,null,E),u=n.child,u.memoizedState=sh(E),u.childLanes=oh(e,s,E),n.memoizedState=rh,ko(null,u));if(ja(n),sd(f)){if(s=f.nextSibling&&f.nextSibling.dataset,s)var I=s.dgst;return s=I,s!==""&&(u=Error(r(419)),u.stack="",u.digest=s,Uo({value:u,source:null,stack:null})),_u(e,n,E)}if(hn||Er(e,n,E,!1),s=(E&e.childLanes)!==0,hn||s){if(Va.current!==null)return _u(e,n,E);if(s=Ft,s!==null&&(u=at(s,E),u!==0&&u!==y.retryLane))throw y.retryLane=u,yr(e,u),Zn(s,e,u),ih;return rd(f)||zu(),_u(e,n,E)}return rd(f)?(n.flags|=192,n.child=e.child,null):(e=y.treeContext,Gt=mi(f.nextSibling),yn=n,mt=!0,Pa=null,di=!1,e!==null&&Am(n,e),n=lh(n,u.children),n.flags|=134221824,n)}function Xg(e,n,a){e.lanes|=n;var s=e.alternate;s!==null&&(s.lanes|=n),Ql(e.return,n,a)}function Wg(e){for(var n=null;e!==null;){var a=e.alternate;a!==null&&ru(a)===null&&(n=e),e=e.sibling}return n}function yu(e,n,a,s,u,f){var y=e.memoizedState;y===null?e.memoizedState={isBackwards:n,rendering:null,renderingStartTime:0,last:s,tail:a,tailMode:u,treeForkCount:f}:(y.isBackwards=n,y.rendering=null,y.renderingStartTime=0,y.last=s,y.tail=a,y.tailMode=u,y.treeForkCount=f)}function uh(e){var n=e.child;for(e.child=null;n!==null;){var a=n.sibling;n.sibling=e.child,e.child=n,n=a}}function ch(e,n,a){var s=n.pendingProps,u=s.revealOrder,f=s.tail;s=s.children;var y=Tn.current;if(n.flags&128)return Ho(n,y),null;var E=(y&2)!==0;if(E?(y=y&1|2,n.flags|=128):y&=1,Ho(n,y),u==="backwards"&&e!==null?(uh(e),mn(e,n,s,a),uh(e)):mn(e,n,s,a),s=mt?Lo:0,!E&&e!==null&&(e.flags&128)!==0)e:for(e=n.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Xg(e,a,n);else if(e.tag===19)Xg(e,a,n);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===n)break e;for(;e.sibling===null;){if(e.return===null||e.return===n)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}switch(u){case"backwards":a=Wg(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null,uh(n)),yu(n,!0,u,null,f,s);break;case"unstable_legacy-backwards":for(a=null,u=n.child,n.child=null;u!==null;){if(e=u.alternate,e!==null&&ru(e)===null){n.child=u;break}e=u.sibling,u.sibling=a,a=u,u=e}yu(n,!0,a,null,f,s);break;case"together":yu(n,!1,null,null,void 0,s);break;case"independent":n.memoizedState=null;break;default:a=Wg(n.child),a===null?(u=n.child,n.child=null):(u=a.sibling,a.sibling=null),yu(n,!1,u,a,f,s)}return n.child}function qg(e,n,a){var s=n.pendingProps;return Ia(n,n.type,s.value),mn(e,n,s.children,a),n.child}function fa(e,n,a){if(e!==null&&(n.dependencies=e.dependencies),Ya|=n.lanes,(a&n.childLanes)===0)if(e!==null){if(Er(e,n,a,!1),(a&n.childLanes)===0)return null}else return null;if(e!==null&&n.child!==e.child)throw Error(r(153));if(n.child!==null){for(e=n.child,a=ra(e,e.pendingProps),n.child=a,a.return=n;e.sibling!==null;)e=e.sibling,a=a.sibling=ra(e,e.pendingProps),a.return=n;a.sibling=null}return n.child}function fh(e,n){return(e.lanes&n)!==0?!0:(e=e.dependencies,!!(e!==null&&Kl(e)))}function SM(e,n,a){switch(n.tag){case 3:P(n,n.stateNode.containerInfo),Ia(n,cn,e.memoizedState.cache),Sr();break;case 27:case 5:de(n);break;case 4:P(n,n.stateNode.containerInfo);break;case 10:Ia(n,n.type,n.memoizedProps.value);break;case 31:if(n.memoizedState!==null)return n.flags|=128,zf(n),null;break;case 13:var s=n.memoizedState;if(s!==null){if(s.dehydrated!==null)return ja(n),n.flags|=128,null;s=Er(e,n,a,!1);var u=n.child.childLanes;return s||(a&u)!==0?kg(e,n,a):(ja(n),e=fa(e,n,a),e!==null?e.sibling:null)}ja(n);break;case 19:if(n.flags&128)return ch(e,n,a);if(u=(e.flags&128)!==0,s=(a&n.childLanes)!==0,s||(Er(e,n,a,!1),s=(a&n.childLanes)!==0),u){if(s)return ch(e,n,a);n.flags|=128}if(u=n.memoizedState,u!==null&&(u.rendering=null,u.tail=null,u.lastEffect=null),Ho(n,Tn.current),s)break;return null;case 22:return n.lanes=0,Bg(e,n,a,n.pendingProps);case 24:Ia(n,cn,e.memoizedState.cache)}return fa(e,n,a)}function Yg(e,n,a){if(e!==null)if(e.memoizedProps!==n.pendingProps)hn=!0;else{if(!fh(e,a)&&(n.flags&128)===0)return hn=!1,SM(e,n,a);hn=(e.flags&131072)!==0}else hn=!1,mt&&(n.flags&1048576)!==0&&Tm(n,Lo,n.index);switch(n.lanes=0,n.tag){case 16:e:{var s=n.pendingProps;if(e=wr(n.elementType),n.type=e,typeof e=="function")_f(e)?(s=Lr(e,s),n.tag=1,n=Vg(null,n,e,s,a)):(n.tag=0,n=ah(null,n,e,s,a));else{if(e!=null){var u=e.$$typeof;if(u===X){n.tag=11,n=Pg(null,n,e,s,a);break e}else if(u===xe){n.tag=14,n=zg(null,n,e,s,a);break e}else if(u===$){n.tag=10,n.type=e,n=qg(null,n,a);break e}}throw n=be(e)||e,Error(r(306,n,""))}}return n;case 0:return ah(e,n,n.type,n.pendingProps,a);case 1:return s=n.type,u=Lr(s,n.pendingProps),Vg(e,n,s,u,a);case 3:e:{if(P(n,n.stateNode.containerInfo),e===null)throw Error(r(387));s=n.pendingProps;var f=n.memoizedState;u=f.element,Lf(e,n),Fo(n,s,null,a);var y=n.memoizedState;if(s=y.cache,Ia(n,cn,s),s!==f.cache&&Tf(n,[cn],a,!0),Bo(),s=y.element,f.isDehydrated)if(f={element:s,isDehydrated:!1,cache:y.cache},n.updateQueue.baseState=f,n.memoizedState=f,n.flags&256){n=jg(e,n,s,a);break e}else if(s!==u){u=ci(Error(r(424)),n),Uo(u),n=jg(e,n,s,a);break e}else{switch(e=n.stateNode.containerInfo,e.nodeType){case 9:e=e.body;break;default:e=e.nodeName==="HTML"?e.ownerDocument.body:e}for(Gt=mi(e.firstChild),yn=n,mt=!0,Pa=null,di=!0,a=Bm(n,null,s,a),n.child=a;a;)a.flags=a.flags&-3|134221824,a=a.sibling}else{if(Sr(),s===u){n=fa(e,n,a);break e}mn(e,n,s,a)}n=n.child}return n;case 26:return _s(e,n),e===null?(a=y0(n.type,null,n.pendingProps,null))?n.memoizedState=a:mt||(n.stateNode=Jv(n.type,n.pendingProps,Pt.current,n)):n.memoizedState=y0(n.type,e.memoizedProps,n.pendingProps,e.memoizedState),null;case 27:return de(n),e===null&&mt&&(s=n.stateNode=m0(n.type,n.pendingProps,Pt.current),yn=n,di=!0,u=Gt,Ja(n.type)?(od=u,Gt=mi(s.firstChild)):Gt=u),mn(e,n,n.pendingProps.children,a),_s(e,n),e===null&&(n.flags|=4194304),n.child;case 5:return e===null&&mt&&((u=s=Gt)&&(s=mE(s,n.type,n.pendingProps,di),s!==null?(n.stateNode=s,yn=n,Gt=mi(s.firstChild),di=!1,u=!0):u=!1),u||za(n)),de(n),u=n.type,f=n.pendingProps,y=e!==null?e.memoizedProps:null,s=f.children,Jh(u,f)?s=null:y!==null&&Jh(u,y)&&(n.flags|=32),n.memoizedState!==null&&(u=Ff(e,n,cM,null,null,a),zs._currentValue=u),_s(e,n),mn(e,n,s,a),n.child;case 6:return e===null&&mt&&((e=a=Gt)&&(a=gE(a,n.pendingProps,di),a!==null?(n.stateNode=a,yn=n,Gt=null,e=!0):e=!1),e||za(n)),null;case 13:return kg(e,n,a);case 4:return P(n,n.stateNode.containerInfo),s=n.pendingProps,e===null?n.child=Cr(n,null,s,a):mn(e,n,s,a),n.child;case 11:return Pg(e,n,n.type,n.pendingProps,a);case 7:return s=n.pendingProps,_s(e,n),mn(e,n,s,a),n.child;case 8:return mn(e,n,n.pendingProps.children,a),n.child;case 12:return mn(e,n,n.pendingProps.children,a),n.child;case 10:return qg(e,n,a);case 9:return u=n.type._context,s=n.pendingProps.children,br(n),u=En(u),s=s(u),n.flags|=1,mn(e,n,s,a),n.child;case 14:return zg(e,n,n.type,n.pendingProps,a);case 15:return Ig(e,n,n.type,n.pendingProps,a);case 19:return ch(e,n,a);case 31:return yM(e,n,a);case 22:return Bg(e,n,a,n.pendingProps);case 24:return br(n),s=En(cn),e===null?(u=Rf(),u===null&&(u=Ft,f=Af(),u.pooledCache=f,f.refCount++,f!==null&&(u.pooledCacheLanes|=a),u=f),n.memoizedState={parent:s,cache:u},Df(n),Ia(n,cn,u)):((e.lanes&a)!==0&&(Lf(e,n),Fo(n,null,null,a),Bo()),u=e.memoizedState,f=n.memoizedState,u.parent!==s?(u={parent:s,cache:s},n.memoizedState=u,n.lanes===0&&(n.memoizedState=n.updateQueue.baseState=u),Ia(n,cn,s)):(s=f.cache,Ia(n,cn,s),s!==u.cache&&Tf(n,[cn],a,!0))),mn(e,n,n.pendingProps.children,a),n.child;case 30:return n.stateNode===null&&(n.stateNode={autoName:null,paired:null,clones:null,ref:null}),s=n.pendingProps,s.name!=null&&s.name!=="auto"?n.flags|=e===null?18882560:18874368:mt&&Yl(n),e!==null&&e.memoizedProps.name!==s.name?n.flags|=4194816:_s(e,n),mn(e,n,s.children,a),n.child;case 29:throw n.pendingProps}throw Error(r(156,n.tag))}function ha(e){e.flags|=4}function hh(e,n,a,s,u){var f;if((f=(e.mode&32)!==0)&&(f=a===null?E0(n,s):E0(n,s)&&(s.src!==a.src||s.srcSet!==a.srcSet)),f){if(e.flags|=16777216,(u&335544128)===u)if(e.stateNode.complete)e.flags|=8192;else if(Cv())e.flags|=8192;else throw Rr=tu,Cf}else e.flags&=-16777217}function Zg(e,n){if(n.type!=="stylesheet"||(n.state.loading&4)!==0)e.flags&=-16777217;else if(e.flags|=16777216,!b0(n))if(Cv())e.flags|=8192;else throw Rr=tu,Cf}function xu(e,n){n!==null&&(e.flags|=4),e.flags&16384&&(n=e.tag!==22?Se():536870912,e.lanes|=n,Es|=n)}function Xo(e,n){if(!mt)switch(e.tailMode){case"visible":break;case"collapsed":for(var a=e.tail,s=null;a!==null;)a.alternate!==null&&(s=a),a=a.sibling;s===null?n||e.tail===null?e.tail=null:e.tail.sibling=null:s.sibling=null;break;default:for(n=e.tail,a=null;n!==null;)n.alternate!==null&&(a=n),n=n.sibling;a===null?e.tail=null:a.sibling=null}}function Vt(e){var n=e.alternate!==null&&e.alternate.child===e.child,a=0,s=0;if(n)for(var u=e.child;u!==null;)a|=u.lanes|u.childLanes,s|=u.subtreeFlags&1206910976,s|=u.flags&1206910976,u.return=e,u=u.sibling;else for(u=e.child;u!==null;)a|=u.lanes|u.childLanes,s|=u.subtreeFlags,s|=u.flags,u.return=e,u=u.sibling;return e.subtreeFlags|=s,e.childLanes=a,n}function MM(e,n,a){var s=n.pendingProps;switch(Sf(n),n.tag){case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return Vt(n),null;case 1:return Vt(n),null;case 3:return a=n.stateNode,s=null,e!==null&&(s=e.memoizedState.cache),n.memoizedState.cache!==s&&(n.flags|=2048),la(cn),w(),a.pendingContext&&(a.context=a.pendingContext,a.pendingContext=null),(e===null||e.child===null)&&(fs(n)?ha(n):e===null||e.memoizedState.isDehydrated&&(n.flags&256)===0||(n.flags|=1024,Ef())),Vt(n),null;case 26:var u=n.type,f=n.memoizedState;return e===null?(ha(n),f!==null?(Vt(n),Zg(n,f)):(Vt(n),hh(n,u,null,s,a))):f?f!==e.memoizedState?(ha(n),Vt(n),Zg(n,f)):(Vt(n),n.flags&=-16777217):(e=e.memoizedProps,e!==s&&ha(n),Vt(n),hh(n,u,e,s,a)),null;case 27:if(Ne(n),a=Pt.current,u=n.type,e!==null&&n.stateNode!=null)e.memoizedProps!==s&&ha(n);else{if(!s){if(n.stateNode===null)throw Error(r(166));return Vt(n),n.subtreeFlags&=-33554433,null}e=$e.current,fs(n)?wm(n):(e=m0(u,s,a),n.stateNode=e,ha(n))}return Vt(n),n.subtreeFlags&=-33554433,null;case 5:if(Ne(n),u=n.type,e!==null&&n.stateNode!=null)e.memoizedProps!==s&&ha(n);else{if(!s){if(n.stateNode===null)throw Error(r(166));return Vt(n),n.subtreeFlags&=-33554433,null}if(f=$e.current,fs(n))wm(n);else{var y=nl(Pt.current);switch(f){case 1:f=y.createElementNS("http://www.w3.org/2000/svg",u);break;case 2:f=y.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;default:switch(u){case"svg":f=y.createElementNS("http://www.w3.org/2000/svg",u);break;case"math":f=y.createElementNS("http://www.w3.org/1998/Math/MathML",u);break;case"script":f=y.createElement("div"),f.innerHTML="<script><\/script>",f=f.removeChild(f.firstChild);break;case"select":f=typeof s.is=="string"?y.createElement("select",{is:s.is}):y.createElement("select"),s.multiple?f.multiple=!0:s.size&&(f.size=s.size);break;default:f=typeof s.is=="string"?y.createElement(u,{is:s.is}):y.createElement(u)}}f[Dt]=n,f[qt]=s;e:for(y=n.child;y!==null;){if(y.tag===5||y.tag===6)f.appendChild(y.stateNode);else if(y.tag!==4&&y.tag!==27&&y.child!==null){y.child.return=y,y=y.child;continue}if(y===n)break e;for(;y.sibling===null;){if(y.return===null||y.return===n)break e;y=y.return}y.sibling.return=y.return,y=y.sibling}n.stateNode=f;e:switch(wn(f,u,s),u){case"button":case"input":case"select":case"textarea":s=!!s.autoFocus;break e;case"img":s=!0;break e;default:s=!1}s&&ha(n)}}return Vt(n),n.subtreeFlags&=-33554433,hh(n,n.type,e===null?null:e.memoizedProps,n.pendingProps,a),null;case 6:if(e&&n.stateNode!=null)e.memoizedProps!==s&&ha(n);else{if(typeof s!="string"&&n.stateNode===null)throw Error(r(166));if(e=Pt.current,fs(n)){if(e=n.stateNode,a=n.memoizedProps,s=null,u=yn,u!==null)switch(u.tag){case 27:case 5:s=u.memoizedProps}e[Dt]=n,e=!!(e.nodeValue===a||s!==null&&s.suppressHydrationWarning===!0||Yv(e.nodeValue,a)),e||za(n,!0)}else e=nl(e).createTextNode(s),e[Dt]=n,n.stateNode=e}return Vt(n),null;case 31:if(a=n.memoizedState,e===null||e.memoizedState!==null){if(s=fs(n),a!==null){if(e===null){if(!s)throw Error(r(318));if(e=n.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(r(557));e[Dt]=n}else Sr(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;Vt(n),e=!1}else a=Ef(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=a),e=!0;if(!e)return n.flags&256?($n(n),n):($n(n),null);if((n.flags&128)!==0)throw Error(r(558))}return Vt(n),null;case 13:if(s=n.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(u=fs(n),s!==null&&s.dehydrated!==null){if(e===null){if(!u)throw Error(r(318));if(u=n.memoizedState,u=u!==null?u.dehydrated:null,!u)throw Error(r(317));u[Dt]=n}else Sr(),(n.flags&128)===0&&(n.memoizedState=null),n.flags|=4;Vt(n),u=!1}else u=Ef(),e!==null&&e.memoizedState!==null&&(e.memoizedState.hydrationErrors=u),u=!0;if(!u)return n.flags&256?($n(n),n):($n(n),null)}return $n(n),(n.flags&128)!==0?(n.lanes=a,n):(a=s!==null,e=e!==null&&e.memoizedState!==null,a&&(s=n.child,u=null,s.alternate!==null&&s.alternate.memoizedState!==null&&s.alternate.memoizedState.cachePool!==null&&(u=s.alternate.memoizedState.cachePool.pool),f=null,s.memoizedState!==null&&s.memoizedState.cachePool!==null&&(f=s.memoizedState.cachePool.pool),f!==u&&(s.flags|=2048)),a!==e&&a&&(n.child.flags|=8192),xu(n,n.updateQueue),Vt(n),null);case 4:return w(),e===null&&qh(n.stateNode.containerInfo),n.flags|=67108864,Vt(n),null;case 10:return la(n.type),Vt(n),null;case 19:if(If(n),s=n.memoizedState,s===null)return Vt(n),null;if(u=(n.flags&128)!==0,f=s.rendering,f===null)if(u)Xo(s,!1);else{if(rn!==0||e!==null&&(e.flags&128)!==0)for(e=n.child;e!==null;){if(f=ru(e),f!==null){for(n.flags|=128,Xo(s,!1),e=f.updateQueue,n.updateQueue=e,xu(n,e),n.subtreeFlags=0,e=a,a=n.child;a!==null;)Mm(a,e),a=a.sibling;return Ho(n,Tn.current&1|2),mt&&sa(n,s.treeForkCount),n.child}e=e.sibling}s.tail!==null&&V()>Uu&&(n.flags|=128,u=!0,Xo(s,!1),n.lanes=4194304)}else{if(!u)if(e=ru(f),e!==null){if(n.flags|=128,u=!0,e=e.updateQueue,n.updateQueue=e,xu(n,e),Xo(s,!0),s.tail===null&&s.tailMode!=="collapsed"&&s.tailMode!=="visible"&&!f.alternate&&!mt)return Vt(n),null}else 2*V()-s.renderingStartTime>Uu&&a!==536870912&&(n.flags|=128,u=!0,Xo(s,!1),n.lanes=4194304);s.isBackwards?(f.sibling=n.child,n.child=f):(e=s.last,e!==null?e.sibling=f:n.child=f,s.last=f)}if(s.tail!==null){e=s.tail;e:{for(a=e;a!==null;){if(a.alternate!==null){a=!1;break e}a=a.sibling}a=!0}return s.rendering=e,s.tail=e.sibling,s.renderingStartTime=V(),e.sibling=null,f=Tn.current,f=u?f&1|2:f&1,s.tailMode==="visible"||s.tailMode==="collapsed"||!a||mt?Ho(n,f):(a=f,Be(bn,n),Be(Tn,a),Ln===null&&(Ln=n)),mt&&sa(n,s.treeForkCount),e}return Vt(n),null;case 22:case 23:return $n(n),Pf(),s=n.memoizedState!==null,e!==null?e.memoizedState!==null!==s&&(n.flags|=8192):s&&(n.flags|=8192),s?(a&536870912)!==0&&(n.flags&128)===0&&(Vt(n),n.subtreeFlags&6&&(n.flags|=8192)):Vt(n),a=n.updateQueue,a!==null&&xu(n,a.retryQueue),a=null,e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(a=e.memoizedState.cachePool.pool),s=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(s=n.memoizedState.cachePool.pool),s!==a&&(n.flags|=2048),e!==null&&Ke(Ar),null;case 24:return a=null,e!==null&&(a=e.memoizedState.cache),n.memoizedState.cache!==a&&(n.flags|=2048),la(cn),Vt(n),null;case 25:return null;case 30:return n.flags|=33554432,Vt(n),null}throw Error(r(156,n.tag))}function EM(e,n){switch(Sf(n),n.tag){case 1:return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 3:return la(cn),w(),e=n.flags,(e&65536)!==0&&(e&128)===0?(n.flags=e&-65537|128,n):null;case 26:case 27:case 5:return Ne(n),null;case 31:if(n.memoizedState!==null){if($n(n),n.alternate===null)throw Error(r(340));Sr()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 13:if($n(n),e=n.memoizedState,e!==null&&e.dehydrated!==null){if(n.alternate===null)throw Error(r(340));Sr()}return e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 19:return If(n),e=n.flags,e&65536?(n.flags=e&-65537|128,e=n.memoizedState,e!==null&&(e.rendering=null,e.tail=null),n.flags|=4,n):null;case 4:return w(),null;case 10:return la(n.type),null;case 22:case 23:return $n(n),Pf(),e!==null&&Ke(Ar),e=n.flags,e&65536?(n.flags=e&-65537|128,n):null;case 24:return la(cn),null;case 25:return null;default:return null}}function Qg(e,n){switch(Sf(n),n.tag){case 3:la(cn),w();break;case 26:case 27:case 5:Ne(n);break;case 4:w();break;case 31:n.memoizedState!==null&&$n(n);break;case 13:$n(n);break;case 19:If(n);break;case 10:la(n.type);break;case 22:case 23:$n(n),Pf(),e!==null&&Ke(Ar);break;case 24:la(cn)}}function Wo(e,n){try{var a=n.updateQueue,s=a!==null?a.lastEffect:null;if(s!==null){var u=s.next;a=u;do{if((a.tag&e)===e){s=void 0;var f=a.create,y=a.inst;s=f(),y.destroy=s}a=a.next}while(a!==u)}}catch(E){Nt(n,n.return,E)}}function Xa(e,n,a){try{var s=n.updateQueue,u=s!==null?s.lastEffect:null;if(u!==null){var f=u.next;s=f;do{if((s.tag&e)===e){var y=s.inst,E=y.destroy;if(E!==void 0){y.destroy=void 0,u=n;var I=a,Q=E;try{Q()}catch(le){Nt(u,I,le)}}}s=s.next}while(s!==f)}}catch(le){Nt(n,n.return,le)}}function Kg(e){var n=e.updateQueue;if(n!==null){var a=e.stateNode;try{Hm(n,a)}catch(s){Nt(e,e.return,s)}}}function Jg(e,n,a){a.props=Lr(e.type,e.memoizedProps),a.state=e.memoizedState;try{a.componentWillUnmount()}catch(s){Nt(e,n,s)}}function Hi(e,n){try{var a=e.ref;if(a!==null){switch(e.tag){case 26:case 27:case 5:var s=e.stateNode;break;case 30:var u=e.stateNode,f=ia(e.memoizedProps,u);(u.ref===null||u.ref.name!==f)&&(u.ref=r0(f)),s=u.ref;break;case 7:if(e.stateNode===null){var y=new ai(e);m(e.child,!1,dE,y,void 0,void 0),e.stateNode=y}s=e.stateNode;break;default:s=e.stateNode}typeof a=="function"?e.refCleanup=a(s):a.current=s}}catch(E){Nt(e,n,E)}}function An(e,n){var a=e.ref,s=e.refCleanup;if(a!==null)if(typeof s=="function")try{s()}catch(u){Nt(e,n,u)}finally{e.refCleanup=null,e=e.alternate,e!=null&&(e.refCleanup=null)}else if(typeof a=="function")try{a(null)}catch(u){Nt(e,n,u)}else a.current=null}function Su(e,n){if((e.tag===5||e.tag===27||e.tag===6)&&e.alternate===null&&n!==null)for(var a=0;a<n.length;a++)f0(e.stateNode,n[a])}function $g(e){for(var n=e.return;n!==null&&(ph(n)&&f0(e.stateNode,n.stateNode),!dh(n));)n=n.return}function qo(e){for(var n=e.return;n!==null&&(ph(n)&&pE(e.stateNode,n.stateNode),!dh(n));)n=n.return}function dh(e){return e.tag===5||e.tag===3||e.tag===27}function ph(e){return e&&e.tag===7&&e.stateNode!==null}function mh(e){var n=e.type,a=e.memoizedProps,s=e.stateNode;try{e:switch(n){case"button":case"input":case"select":case"textarea":a.autoFocus&&s.focus();break e;case"img":a.src?s.src=a.src:a.srcSet&&(s.srcset=a.srcSet)}}catch(u){Nt(e,e.return,u)}}function gh(e,n,a){try{var s=e.stateNode;ZM(s,e.type,a,n),s[qt]=n}catch(u){Nt(e,e.return,u)}}function ev(e){return e.tag===5||e.tag===3||e.tag===26||e.tag===27&&Ja(e.type)||e.tag===4}function vh(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||ev(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.tag===27&&Ja(e.type)||e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function _h(e,n,a,s){var u=e.tag;if(u===5||u===6)u=e.stateNode,n?(a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a).insertBefore(u,n):(n=a.nodeType===9?a.body:a.nodeName==="HTML"?a.ownerDocument.body:a,n.appendChild(u),a=a._reactRootContainer,a!=null||n.onclick!==null||(n.onclick=Ii)),Su(e,s),bt=!0;else if(u!==4&&(u===27&&(Su(e,s),s=null,Ja(e.type)&&(a=e.stateNode,n=null)),e=e.child,e!==null))for(_h(e,n,a,s),e=e.sibling;e!==null;)_h(e,n,a,s),e=e.sibling}function Mu(e,n,a,s){var u=e.tag;if(u===5||u===6)u=e.stateNode,n?a.insertBefore(u,n):a.appendChild(u),Su(e,s),bt=!0;else if(u!==4&&(u===27&&(Su(e,s),s=null,Ja(e.type)&&(a=e.stateNode)),e=e.child,e!==null))for(Mu(e,n,a,s),e=e.sibling;e!==null;)Mu(e,n,a,s),e=e.sibling}function tv(e){var n=e.stateNode,a=e.memoizedProps;try{for(var s=e.type,u=n.attributes;u.length;)n.removeAttributeNode(u[0]);wn(n,s,a),n[Dt]=e,n[qt]=a}catch(f){Nt(e,e.return,f)}}var Eu=!1,ei=null;function nv(e){(e.tag===30||(e.subtreeFlags&33554432)!==0)&&(Eu=!0)}var Gi=null;function iv(){var e=Gi;return Gi=null,e}var Wn=0;function ys(e,n,a,s,u){return Wn=0,av(e.child,n,a,s,u)}function av(e,n,a,s,u){for(var f=!1;e!==null;){if(e.tag===5){var y=e.stateNode;if(s!==null){var E=td(y);s.push(E),E.view&&(f=!0)}else f||td(y).view&&(f=!0);Eu=!0,i0(y,Wn===0?n:n+"_"+Wn,a),Wn++}else(e.tag!==22||e.memoizedState===null)&&(e.tag===30&&u||av(e.child,n,a,s,u)&&(f=!0));e=e.sibling}return f}function Vi(e,n){for(;e!==null;)e.tag===5?a0(e.stateNode,e.memoizedProps):(e.tag!==22||e.memoizedState===null)&&(e.tag===30&&n||Vi(e.child,n)),e=e.sibling}function bu(e){if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if((e.tag!==22||e.memoizedState===null)&&(bu(e),e.tag===30&&(e.flags&18874368)!==0&&e.stateNode.paired)){var n=e.memoizedProps;if(n.name==null||n.name==="auto")throw Error(r(544));var a=n.name;n=aa(n.default,n.share),n!=="none"&&(ys(e,a,n,null,!1)||Vi(e.child,!1))}e=e.sibling}}function yh(e,n){if(e.tag===30){var a=e.stateNode,s=e.memoizedProps,u=ia(s,a),f=aa(s.default,a.paired?s.share:s.enter);f!=="none"?ys(e,u,f,null,!1)?(bu(e),a.paired||n||ws(e,s.onEnter)):Vi(e.child,!1):bu(e)}else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)yh(e,n),e=e.sibling;else bu(e)}function xh(e){if(ei!==null&&ei.size!==0){var n=ei;if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&(e.flags&18874368)!==0){var a=e.memoizedProps,s=a.name;if(s!=null&&s!=="auto"){var u=n.get(s);if(u!==void 0){var f=aa(a.default,a.share);if(f!=="none"&&(ys(e,s,f,null,!1)?(f=e.stateNode,u.paired=f,f.paired=u,ws(e,a.onShare)):Vi(e.child,!1)),n.delete(s),n.size===0)break}}}xh(e)}e=e.sibling}}}function Sh(e){if(e.tag===30){var n=e.memoizedProps,a=ia(n,e.stateNode),s=ei!==null?ei.get(a):void 0,u=aa(n.default,s!==void 0?n.share:n.exit);u!=="none"&&(ys(e,a,u,null,!1)?s!==void 0?(u=e.stateNode,s.paired=u,u.paired=s,ei.delete(a),ws(e,n.onShare)):ws(e,n.onExit):Vi(e.child,!1)),ei!==null&&xh(e)}else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)Sh(e),e=e.sibling;else ei!==null&&xh(e)}function rv(e){for(e=e.child;e!==null;){if(e.tag===30){var n=e.memoizedProps,a=ia(n,e.stateNode);n=aa(n.default,n.update),e.flags&=-5,n!=="none"&&ys(e,a,n,e.memoizedState=[],!1)}else(e.subtreeFlags&33554432)!==0&&rv(e);e=e.sibling}}function Mh(e){if((e.subtreeFlags&18874368)!==0)for(e=e.child;e!==null;){if(e.tag!==22||e.memoizedState===null){if(e.tag===30&&(e.flags&18874368)!==0){var n=e.stateNode;n.paired!==null&&(n.paired=null,Vi(e.child,!1))}Mh(e)}e=e.sibling}}function Tu(e){if(e.tag===30)e.stateNode.paired=null,Vi(e.child,!1),Mh(e);else if((e.subtreeFlags&33554432)!==0)for(e=e.child;e!==null;)Tu(e),e=e.sibling;else Mh(e)}function sv(e){for(e=e.child;e!==null;)e.tag===30?Vi(e.child,!1):(e.subtreeFlags&33554432)!==0&&sv(e),e=e.sibling}function Eh(e,n,a,s,u,f,y){for(var E=!1;n!==null;){if(n.tag===5){var I=n.stateNode;if(f!==null&&Wn<f.length){var Q=f[Wn],le=td(I);(Q.view||le.view)&&(E=!0);var Ee;if(Ee=(e.flags&4)===0)if(le.clip)Ee=!0;else{Ee=Q.rect;var q=le.rect;Ee=Ee.y!==q.y||Ee.x!==q.x||Ee.height!==q.height||Ee.width!==q.width}Ee&&(e.flags|=4),le.abs?le=!Q.abs:(Q=Q.rect,le=le.rect,le=Q.height!==le.height||Q.width!==le.width),le&&(e.flags|=32)}else e.flags|=32;(e.flags&4)!==0&&i0(I,Wn===0?a:a+"_"+Wn,u),E&&(e.flags&4)!==0||(Gi===null&&(Gi=[]),Gi.push(I,Wn===0?s:s+"_"+Wn,n.memoizedProps)),Wn++}else(n.tag!==22||n.memoizedState===null)&&(n.tag===30&&y?e.flags|=n.flags&32:Eh(e,n.child,a,s,u,f,y)&&(E=!0));n=n.sibling}return E}function ov(e,n){for(e=e.child;e!==null;){if(e.tag===30){var a=e.memoizedProps,s=e.stateNode,u=ia(a,s),f=aa(a.default,a.update),y;y=e.memoizedState,e.memoizedState=null,s=e;var E=e.child;Wn=0,u=Eh(s,E,u,u,f,y,!1),(e.flags&4)!==0&&u&&ws(e,a.onUpdate)}else(e.subtreeFlags&33554432)!==0&&ov(e);e=e.sibling}}var xn=!1,Lt=!1,ji=!1,bh=!1,lv=typeof WeakSet=="function"?WeakSet:Set,Sn=null,ki=!1,Yo=!1,Au=!1,Th=!1;function bM(e,n,a){if(e=e.containerInfo,Qh=Is,e=hm(e),ff(e)){if("selectionStart"in e)var s={start:e.selectionStart,end:e.selectionEnd};else e:{s=(s=e.ownerDocument)&&s.defaultView||window;var u=s.getSelection&&s.getSelection();if(u&&u.rangeCount!==0){s=u.anchorNode;var f=u.anchorOffset,y=u.focusNode;u=u.focusOffset;try{s.nodeType,y.nodeType}catch{s=null;break e}var E=0,I=-1,Q=-1,le=0,Ee=0,q=e,ae=null;t:for(;;){for(var Ge;q!==s||f!==0&&q.nodeType!==3||(I=E+f),q!==y||u!==0&&q.nodeType!==3||(Q=E+u),q.nodeType===3&&(E+=q.nodeValue.length),(Ge=q.firstChild)!==null;)ae=q,q=Ge;for(;;){if(q===e)break t;if(ae===s&&++le===f&&(I=E),ae===y&&++Ee===u&&(Q=E),(Ge=q.nextSibling)!==null)break;q=ae,ae=q.parentNode}q=Ge}s=I===-1||Q===-1?null:{start:I,end:Q}}else s=null}s=s||{start:0,end:0}}else s=null;for(Kh={focusedElem:e,selectionRange:s},Is=!1,a=(a&335544064)===a,Sn=n,n=a?9270:1024;Sn!==null;){if(e=Sn,a&&(s=e.deletions,s!==null))for(f=0;f<s.length;f++)a&&Sh(s[f]);if(e.alternate===null&&(e.flags&2)!==0)a&&nv(e),wu(a);else{if(e.tag===22){if(s=e.alternate,e.memoizedState!==null){s!==null&&s.memoizedState===null&&a&&Sh(s),wu(a);continue}else if(s!==null&&s.memoizedState!==null){a&&nv(e),wu(a);continue}}s=e.child,(e.subtreeFlags&n)!==0&&s!==null?(s.return=e,Sn=s):(a&&rv(e),wu(a))}}ei=null}function wu(e){for(;Sn!==null;){var n=Sn,a=e,s=n.alternate,u=n.flags;switch(n.tag){case 0:case 11:case 15:break;case 1:if((u&1024)!==0&&s!==null){a=void 0,u=s.memoizedProps,s=s.memoizedState;var f=n.stateNode;try{var y=Lr(n.type,u);a=f.getSnapshotBeforeUpdate(y,s),f.__reactInternalSnapshotBeforeUpdate=a}catch(E){Nt(n,n.return,E)}}break;case 3:if((u&1024)!==0){if(s=n.stateNode.containerInfo,a=s.nodeType,a===9)ad(s);else if(a===1)switch(s.nodeName){case"HEAD":case"HTML":case"BODY":ad(s);break;default:s.textContent=""}}break;case 5:case 26:case 27:case 6:case 4:case 17:break;case 30:a&&s!==null&&(a=ia(s.memoizedProps,s.stateNode),u=n.memoizedProps,u=aa(u.default,u.update),u!=="none"&&ys(s,a,u,s.memoizedState=[],!0));break;default:if((u&1024)!==0)throw Error(r(163))}if(s=n.sibling,s!==null){s.return=n.return,Sn=s;break}Sn=n.return}}function uv(e,n,a){var s=a.flags;switch(a.tag){case 0:case 11:case 15:Xi(e,a),s&4&&Wo(5,a);break;case 1:if(Xi(e,a),s&4)if(e=a.stateNode,n===null)try{e.componentDidMount()}catch(y){Nt(a,a.return,y)}else{var u=Lr(a.type,n.memoizedProps);n=n.memoizedState;try{e.componentDidUpdate(u,n,e.__reactInternalSnapshotBeforeUpdate)}catch(y){Nt(a,a.return,y)}}s&64&&Kg(a),s&512&&Hi(a,a.return);break;case 3:if(Xi(e,a),s&64&&(e=a.updateQueue,e!==null)){if(n=null,a.child!==null)switch(a.child.tag){case 27:case 5:n=a.child.stateNode;break;case 1:n=a.child.stateNode}try{Hm(e,n)}catch(y){Nt(a,a.return,y)}}break;case 27:n===null&&s&4&&tv(a);case 26:case 5:Xi(e,a),n===null&&s&4&&mh(a),s&512&&Hi(a,a.return);break;case 12:Xi(e,a);break;case 31:Xi(e,a),s&4&&dv(e,a);break;case 13:Xi(e,a),s&4&&pv(e,a),s&64&&(e=a.memoizedState,e!==null&&(e=e.dehydrated,e!==null&&(a=zM.bind(null,a),vE(e,a))));break;case 22:if(s=a.memoizedState!==null||xn,!s){var f=n!==null&&n.memoizedState!==null||Lt;n=xn,u=Lt,xn=s,(Lt=f)&&!u?(s=2,(a.subtreeFlags&8772)!==0&&(s|=1),Ai(e,a,s)):Xi(e,a),xn=n,Lt=u}break;case 30:Xi(e,a),s&512&&Hi(a,a.return);break;case 7:s&512&&Hi(a,a.return);default:Xi(e,a)}}function Ah(e,n){for(e=e.child;e!==null;)cv(e,n),e=e.sibling}function cv(e,n){switch(e.tag){case 5:case 26:try{var a=e.stateNode;if(n){var s=a.style;typeof s.setProperty=="function"?s.setProperty("display","none","important"):s.display="none"}else{var u=e.stateNode,f=e.memoizedProps.style,y=f!=null&&f.hasOwnProperty("display")?f.display:null;u.style.display=y==null||typeof y=="boolean"?"":(""+y).trim()}}catch(I){Nt(e,e.return,I)}wh(e,n);break;case 6:try{e.stateNode.nodeValue=n?"":e.memoizedProps,bt=!0}catch(I){Nt(e,e.return,I)}break;case 18:try{var E=e.stateNode;n?n0(E,!0):n0(e.stateNode,!1)}catch(I){Nt(e,e.return,I)}break;case 22:case 23:e.memoizedState===null&&Ah(e,n);break;default:Ah(e,n)}}function wh(e,n){if(e.subtreeFlags&67108864)for(e=e.child;e!==null;){e:{var a=e,s=n;switch(a.tag){case 4:cv(a,s);break e;case 22:a.memoizedState===null&&wh(a,s);break e;default:wh(a,s)}}e=e.sibling}}function fv(e){var n=e.alternate;n!==null&&(e.alternate=null,fv(n)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(n=e.stateNode,n!==null&&La(n)),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}var Yt=null,qn=!1;function bi(e,n,a){for(a=a.child;a!==null;)hv(e,n,a),a=a.sibling}function hv(e,n,a){if(Xt&&typeof Xt.onCommitFiberUnmount=="function")try{Xt.onCommitFiberUnmount(wt,a)}catch{}switch(a.tag){case 26:Lt||An(a,n),bi(e,n,a),a.memoizedState?a.memoizedState.count--:a.stateNode&&!Lt&&(a=a.stateNode,a.parentNode.removeChild(a));break;case 27:Lt||An(a,n),qo(a);var s=Yt,u=qn;Ja(a.type)&&(Yt=a.stateNode,qn=!1),bi(e,n,a),g0(a.stateNode,a.type,a.memoizedProps),Yt=s,qn=u;break;case 5:Lt||An(a,n),qo(a);case 6:if(a.tag===6&&qo(a),s=Yt,u=qn,Yt=null,bi(e,n,a),Yt=s,qn=u,Yt!==null)if(qn)try{(Yt.nodeType===9?Yt.body:Yt.nodeName==="HTML"?Yt.ownerDocument.body:Yt).removeChild(a.stateNode),bt=!0}catch(f){Nt(a,n,f)}else try{Yt.removeChild(a.stateNode),bt=!0}catch(f){Nt(a,n,f)}break;case 18:Yt!==null&&(qn?(e=Yt,t0(e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,a.stateNode),Bs(e)):t0(Yt,a.stateNode));break;case 4:s=Yt,u=qn,Yt=a.stateNode.containerInfo,qn=!0,bi(e,n,a),Yt=s,qn=u;break;case 0:case 11:case 14:case 15:Xa(2,a,n),Lt||Xa(4,a,n),bi(e,n,a);break;case 1:Lt||(An(a,n),s=a.stateNode,typeof s.componentWillUnmount=="function"&&Jg(a,n,s)),bi(e,n,a);break;case 21:bi(e,n,a);break;case 22:Lt=(s=Lt)||a.memoizedState!==null,bi(e,n,a),Lt=s;break;case 30:An(a,n),bi(e,n,a);break;case 7:Lt||An(a,n),bi(e,n,a);break;default:bi(e,n,a)}}function dv(e,n){if(n.memoizedState===null&&(e=n.alternate,e!==null&&(e=e.memoizedState,e!==null))){e=e.dehydrated;try{Bs(e)}catch(a){Nt(n,n.return,a)}}}function pv(e,n){if(n.memoizedState===null&&(e=n.alternate,e!==null&&(e=e.memoizedState,e!==null&&(e=e.dehydrated,e!==null))))try{Bs(e)}catch(a){Nt(n,n.return,a)}}function TM(e){switch(e.tag){case 31:case 13:case 19:var n=e.stateNode;return n===null&&(n=e.stateNode=new lv),n;case 22:return e=e.stateNode,n=e._retryCache,n===null&&(n=e._retryCache=new lv),n;default:throw Error(r(435,e.tag))}}function Ru(e,n){var a=TM(e);n.forEach(function(s){if(!a.has(s)){a.add(s);var u=IM.bind(null,e,s);s.then(u,u)}})}function Fn(e,n,a){var s=n.deletions;if(s!==null)for(var u=0;u<s.length;u++){var f=s[u],y=e,E=n,I=E;e:for(;I!==null;){switch(I.tag){case 27:if(Ja(I.type)){Yt=I.stateNode,qn=!1;break e}break;case 5:Yt=I.stateNode,qn=!1;break e;case 3:case 4:Yt=I.stateNode.containerInfo,qn=!0;break e}I=I.return}if(Yt===null)throw Error(r(160));hv(y,E,f),Yt=null,qn=!1,y=f.alternate,y!==null&&(y.return=null),f.return=null}if(n.subtreeFlags&13886)for(n=n.child;n!==null;)mv(n,e,a),n=n.sibling}var Ti=null;function mv(e,n,a){var s=e.alternate,u=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(u&4&&(s=e.updateQueue,s=s!==null?s.events:null,s!==null))for(var f=0;f<s.length;f++){var y=s[f];y.ref.impl=y.nextImpl}Fn(n,e,a),Hn(e),u&4&&(Xa(3,e,e.return),Wo(3,e),Xa(5,e,e.return));break;case 1:Fn(n,e,a),Hn(e),u&512&&(Lt||s===null||An(s,s.return)),u&64&&xn&&(e=e.updateQueue,e!==null&&(n=e.callbacks,n!==null&&(a=e.shared.hiddenCallbacks,e.shared.hiddenCallbacks=a===null?n:a.concat(n))));break;case 26:if(f=Ti,Fn(n,e,a),Hn(e),u&512&&(Lt||s===null||An(s,s.return)),u&4)if(u=s!==null?s.memoizedState:null,a=e.memoizedState,s===null)if(a===null)if(e.stateNode===null)if(xn)e.stateNode=Jv(e.type,e.memoizedProps,n.containerInfo,e);else{e:{n=e.type,a=e.memoizedProps,u=f.ownerDocument||f;t:switch(n){case"title":s=u.getElementsByTagName("title")[0],(!s||s[Da]||s[Dt]||s.namespaceURI==="http://www.w3.org/2000/svg"||s.hasAttribute("itemprop"))&&(s=u.createElement(n),u.head.insertBefore(s,u.querySelector("head > title"))),wn(s,n,a),s[Dt]=e,nn(s),n=s;break e;case"link":if(f=M0("link","href",u).get(n+(a.href||""))){for(y=0;y<f.length;y++)if(s=f[y],s.getAttribute("href")===(a.href==null||a.href===""?null:a.href)&&s.getAttribute("rel")===(a.rel==null?null:a.rel)&&s.getAttribute("title")===(a.title==null?null:a.title)&&s.getAttribute("crossorigin")===(a.crossOrigin==null?null:a.crossOrigin)){f.splice(y,1);break t}}s=u.createElement(n),wn(s,n,a),u.head.appendChild(s);break;case"meta":if(f=M0("meta","content",u).get(n+(a.content||""))){for(y=0;y<f.length;y++)if(s=f[y],s.getAttribute("content")===(a.content==null?null:""+a.content)&&s.getAttribute("name")===(a.name==null?null:a.name)&&s.getAttribute("property")===(a.property==null?null:a.property)&&s.getAttribute("http-equiv")===(a.httpEquiv==null?null:a.httpEquiv)&&s.getAttribute("charset")===(a.charSet==null?null:a.charSet)){f.splice(y,1);break t}}s=u.createElement(n),wn(s,n,a),u.head.appendChild(s);break;default:throw Error(r(468,n))}s[Dt]=e,nn(s),n=s}e.stateNode=n}else xn||fd(f,e.type,e.stateNode);else e.stateNode=S0(f,a,e.memoizedProps);else u!==a?(u===null?(n=s.stateNode,n===null||Lt||n.parentNode.removeChild(n)):u.count--,a===null?xn||fd(f,e.type,e.stateNode):S0(f,a,e.memoizedProps)):a===null&&e.stateNode!==null&&gh(e,e.memoizedProps,s.memoizedProps);break;case 27:Fn(n,e,a),Hn(e),u&512&&(Lt||s===null||An(s,s.return)),s!==null&&u&4&&gh(e,e.memoizedProps,s.memoizedProps);break;case 5:if(f=ji,ji=!1,Fn(n,e,a),ji=f,Hn(e),u&512&&(Lt||s===null||An(s,s.return)),e.flags&32){n=e.stateNode;try{ts(n,""),bt=!0}catch(le){Nt(e,e.return,le)}}u&4&&e.stateNode!=null&&(n=e.memoizedProps,gh(e,n,s!==null?s.memoizedProps:n)),u&1024&&(bh=!0);break;case 6:if(Fn(n,e,a),Hn(e),u&4){if(e.stateNode===null)throw Error(r(162));n=e.memoizedProps,a=e.stateNode;try{a.nodeValue=n,bt=!0}catch(le){Nt(e,e.return,le)}}break;case 3:if(bt=!1,ju=null,f=Ti,Ti=il(n.containerInfo),Fn(n,e,a),Ti=f,Hn(e),u&4&&s!==null&&s.memoizedState.isDehydrated)try{Bs(n.containerInfo)}catch(le){Nt(e,e.return,le)}bh&&(bh=!1,gv(e)),bt=!1;break;case 4:u=ji,ji=xn,s=zp(),f=Ti,Ti=il(e.stateNode.containerInfo),Fn(n,e,a),Hn(e),Ti=f,bt&&Yo&&(Au=!0),bt=s,ji=u;break;case 12:Fn(n,e,a),Hn(e);break;case 31:Fn(n,e,a),Hn(e),u&4&&(n=e.updateQueue,n!==null&&(e.updateQueue=null,Ru(e,n)));break;case 13:Fn(n,e,a),Hn(e),e.child.flags&8192&&e.memoizedState!==null!=(s!==null&&s.memoizedState!==null)&&(Lu=V()),u&4&&(n=e.updateQueue,n!==null&&(e.updateQueue=null,Ru(e,n)));break;case 22:f=e.memoizedState!==null,y=s!==null&&s.memoizedState!==null;var E=xn,I=Lt,Q=ji;xn=E||f,ji=Q||f,Lt=I||y,Fn(n,e,a),Lt=I,ji=Q,xn=E,Hn(e),u&8192&&(n=e.stateNode,n._visibility=f?n._visibility&-2:n._visibility|1,!f||s===null||y||xn||Lt||(n=y||Lt,a=xn,s=Lt,xn=f||xn,Lt=n,Wa(e,2),xn=a,Lt=s),!f&&ji||Ah(e,f)),u&4&&(n=e.updateQueue,n!==null&&(a=n.retryQueue,a!==null&&(n.retryQueue=null,Ru(e,a))));break;case 19:Fn(n,e,a),Hn(e),u&4&&(n=e.updateQueue,n!==null&&(e.updateQueue=null,Ru(e,n)));break;case 30:u&512&&(Lt||s===null||An(s,s.return)),u=zp(),f=Yo,y=(a&335544064)===a,E=e.memoizedProps,Yo=y&&aa(E.default,E.update)!=="none",Fn(n,e,a),Hn(e),y&&s!==null&&bt&&(e.flags|=4),Yo=f,bt=u;break;case 21:break;case 7:u&512&&(Lt||s===null||An(s,s.return)),s&&s.stateNode!==null&&(s.stateNode._fragmentFiber=e);default:Fn(n,e,a),Hn(e)}}function Hn(e){var n=e.flags;if(n&2){try{for(var a,s=e.return;s!==null;){if(ev(s)){a=s;break}s=s.return}s=null;for(var u=e.return;u!==null;){if(ph(u)){var f=u.stateNode;s===null?s=[f]:s.push(f)}if(dh(u))break;u=u.return}var y=s;if(a==null)throw Error(r(160));switch(a.tag){case 27:var E=a.stateNode,I=vh(e);Mu(e,I,E,y);break;case 5:var Q=a.stateNode;a.flags&32&&(ts(Q,""),a.flags&=-33);var le=vh(e);Mu(e,le,Q,y);break;case 3:case 4:var Ee=a.stateNode.containerInfo,q=vh(e);_h(e,q,Ee,y);break;default:throw Error(r(161))}}catch(ae){Nt(e,e.return,ae)}e.flags&=-3}n&4096&&(e.flags&=-4097)}function gv(e){if(e.subtreeFlags&1024)for(e=e.child;e!==null;){var n=e;gv(n),n.tag===5&&n.flags&1024&&(n=n.stateNode,Is=!0,n.reset(),Is=!1),e=e.sibling}}function xs(e,n){if(n.subtreeFlags&9270)for(n=n.child;n!==null;)vv(n,e),n=n.sibling;else ov(n)}function vv(e,n){var a=e.alternate;if(a===null)yh(e,!1);else switch(e.tag){case 3:if(Th=ki=!1,iv(),xs(n,e),!ki&&!Au){if(e=Gi,e!==null)for(var s=0;s<e.length;s+=3){a=e[s];var u=e[s+1];a0(a,e[s+2]),a=a.ownerDocument.documentElement,a!==null&&a.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group("+u+")"})}e=n.containerInfo,e=e.nodeType===9?e.documentElement:e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName===""&&(e.style.viewTransitionName="none",e.animate({opacity:[0,0],pointerEvents:["none","none"]},{duration:0,fill:"forwards",pseudoElement:"::view-transition-group(root)"}),e.animate({width:[0,0],height:[0,0]},{duration:0,fill:"forwards",pseudoElement:"::view-transition"})),Th=!0}Gi=null;break;case 5:xs(n,e);break;case 4:s=ki,ki=!1,xs(n,e),ki&&(Au=!0),ki=s;break;case 22:e.memoizedState===null&&(a.memoizedState!==null?yh(e,!1):xs(n,e));break;case 30:s=ki,u=iv(),ki=!1,xs(n,e),ki&&(e.flags|=4);var f=e.memoizedProps,y=e.stateNode;n=ia(f,y),y=ia(a.memoizedProps,y);var E=aa(f.default,f.update);E==="none"?n=!1:(f=a.memoizedState,a.memoizedState=null,a=e.child,Wn=0,n=Eh(e,a,n,y,E,f,!0),Wn!==(f===null?0:f.length)&&(e.flags|=32)),(e.flags&4)!==0&&n?(ws(e,e.memoizedProps.onUpdate),Gi=u):u!==null&&(u.push.apply(u,Gi),Gi=u),ki=(e.flags&32)!==0?!0:s;break;default:xs(n,e)}}function Xi(e,n){if(n.subtreeFlags&8772)for(n=n.child;n!==null;)uv(e,n.alternate,n),n=n.sibling}function Wa(e,n){for(e=e.child;e!==null;){var a=e,s=n;switch(a.tag){case 0:case 11:case 14:case 15:Xa(4,a,a.return),Wa(a,s);break;case 1:An(a,a.return);var u=a.stateNode;typeof u.componentWillUnmount=="function"&&Jg(a,a.return,u),Wa(a,s);break;case 27:(s&2)!==0&&g0(a.stateNode,a.type,a.memoizedProps);case 5:An(a,a.return),a.tag!==5&&a.tag!==27||qo(a),Wa(a,s);break;case 6:qo(a);break;case 26:An(a,a.return),u=a.stateNode,a.memoizedState!==null||u===null||Lt||u.parentNode.removeChild(u),Wa(a,s);break;case 22:a.memoizedState===null&&Wa(a,s);break;case 30:An(a,a.return),Wa(a,s);break;case 7:An(a,a.return);default:Wa(a,s)}e=e.sibling}}function Ai(e,n,a){for(a=(n.subtreeFlags&8772)!==0?a:a&-2,n=n.child;n!==null;){var s=n.alternate,u=e,f=n,y=f.flags,E=(a&1)!==0;switch(f.tag){case 0:case 11:case 15:Ai(u,f,a),Wo(4,f);break;case 1:if(Ai(u,f,a),s=f,u=s.stateNode,typeof u.componentDidMount=="function")try{u.componentDidMount()}catch(le){Nt(s,s.return,le)}if(s=f,u=s.updateQueue,u!==null){var I=s.stateNode;try{var Q=u.shared.hiddenCallbacks;if(Q!==null)for(u.shared.hiddenCallbacks=null,u=0;u<Q.length;u++)Fm(Q[u],I)}catch(le){Nt(s,s.return,le)}}E&&y&64&&Kg(f),Hi(f,f.return);break;case 27:(a&2)!==0&&tv(f);case 5:f.tag!==5&&f.tag!==27||$g(f),Ai(u,f,a),E&&s===null&&y&4&&mh(f),Hi(f,f.return);break;case 6:$g(f);break;case 26:I=f.stateNode,f.memoizedState!==null||I===null||xn||fd(il(I.ownerDocument),f.type,I),Ai(u,f,a),E&&s===null&&y&4&&mh(f),Hi(f,f.return);break;case 12:Ai(u,f,a);break;case 31:Ai(u,f,a),E&&y&4&&dv(u,f);break;case 13:Ai(u,f,a),E&&y&4&&pv(u,f);break;case 22:f.memoizedState===null&&Ai(u,f,a),Hi(f,f.return);break;case 30:Ai(u,f,a),Hi(f,f.return);break;case 7:Hi(f,f.return);default:Ai(u,f,a)}n=n.sibling}}function Rh(e,n){var a=null;e!==null&&e.memoizedState!==null&&e.memoizedState.cachePool!==null&&(a=e.memoizedState.cachePool.pool),e=null,n.memoizedState!==null&&n.memoizedState.cachePool!==null&&(e=n.memoizedState.cachePool.pool),e!==a&&(e!=null&&e.refCount++,a!=null&&No(a))}function Ch(e,n){e=null,n.alternate!==null&&(e=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==e&&(n.refCount++,e!=null&&No(e))}function pi(e,n,a,s){var u=(a&335544064)===a;if(n.subtreeFlags&(u?10262:10256))for(n=n.child;n!==null;)_v(e,n,a,s),n=n.sibling;else u&&sv(n)}function _v(e,n,a,s){var u=(a&335544064)===a;u&&n.alternate===null&&n.return!==null&&n.return.alternate!==null&&Tu(n);var f=n.flags;switch(n.tag){case 0:case 11:case 15:pi(e,n,a,s),f&2048&&Wo(9,n);break;case 1:pi(e,n,a,s);break;case 3:pi(e,n,a,s),u&&Th&&(e=e.containerInfo,e=e.nodeType===9?e.body:e.nodeName==="HTML"?e.ownerDocument.body:e,e.style.viewTransitionName==="root"&&(e.style.viewTransitionName=""),e=e.ownerDocument.documentElement,e!==null&&e.style.viewTransitionName==="none"&&(e.style.viewTransitionName="")),f&2048&&(f=null,n.alternate!==null&&(f=n.alternate.memoizedState.cache),n=n.memoizedState.cache,n!==f&&(n.refCount++,f!=null&&No(f)));break;case 12:if(f&2048){pi(e,n,a,s),f=n.stateNode;try{var y=n.memoizedProps,E=y.id,I=y.onPostCommit;typeof I=="function"&&I(E,n.alternate===null?"mount":"update",f.passiveEffectDuration,-0)}catch(Q){Nt(n,n.return,Q)}}else pi(e,n,a,s);break;case 31:pi(e,n,a,s);break;case 13:pi(e,n,a,s);break;case 23:break;case 22:y=n.stateNode,E=n.alternate,n.memoizedState!==null?(u&&E!==null&&E.memoizedState===null&&Tu(E),y._visibility&2?pi(e,n,a,s):Zo(e,n)):(u&&E!==null&&E.memoizedState!==null&&Tu(n),y._visibility&2?pi(e,n,a,s):(y._visibility|=2,Ss(e,n,a,s,(n.subtreeFlags&10256)!==0||!1))),f&2048&&Rh(E,n);break;case 24:pi(e,n,a,s),f&2048&&Ch(n.alternate,n);break;case 30:u&&(f=n.alternate,f!==null&&(Vi(f.child,!0),Vi(n.child,!0))),pi(e,n,a,s);break;default:pi(e,n,a,s)}}function Ss(e,n,a,s,u){for(u=u&&((n.subtreeFlags&10256)!==0||!1),n=n.child;n!==null;){var f=e,y=n,E=a,I=s,Q=y.flags;switch(y.tag){case 0:case 11:case 15:Ss(f,y,E,I,u),Wo(8,y);break;case 23:break;case 22:var le=y.stateNode;y.memoizedState!==null?le._visibility&2?Ss(f,y,E,I,u):Zo(f,y):(le._visibility|=2,Ss(f,y,E,I,u)),u&&Q&2048&&Rh(y.alternate,y);break;case 24:Ss(f,y,E,I,u),u&&Q&2048&&Ch(y.alternate,y);break;default:Ss(f,y,E,I,u)}n=n.sibling}}function Zo(e,n){if(n.subtreeFlags&10256)for(n=n.child;n!==null;){var a=e,s=n,u=s.flags;switch(s.tag){case 22:Zo(a,s),u&2048&&Rh(s.alternate,s);break;case 24:Zo(a,s),u&2048&&Ch(s.alternate,s);break;default:Zo(a,s)}n=n.sibling}}var Ur=8192;function Nr(e,n,a){if(e.subtreeFlags&Ur)for(e=e.child;e!==null;)yv(e,n,a),e=e.sibling}function yv(e,n,a){switch(e.tag){case 26:Nr(e,n,a),e.flags&Ur&&(e.memoizedState!==null?LE(a,Ti,e.memoizedState,e.memoizedProps):(e=e.stateNode,(n&335544128)===n&&A0(a,e)));break;case 5:Nr(e,n,a),e.flags&Ur&&(e=e.stateNode,(n&335544128)===n&&A0(a,e));break;case 3:case 4:var s=Ti;Ti=il(e.stateNode.containerInfo),Nr(e,n,a),Ti=s;break;case 22:e.memoizedState===null&&(s=e.alternate,s!==null&&s.memoizedState!==null?(s=Ur,Ur=16777216,Nr(e,n,a),Ur=s):Nr(e,n,a));break;case 30:if((e.flags&Ur)!==0&&(s=e.memoizedProps.name,s!=null&&s!=="auto")){var u=e.stateNode;u.paired=null,ei===null&&(ei=new Map),ei.set(s,u)}Nr(e,n,a);break;default:Nr(e,n,a)}}function xv(e){var n=e.alternate;if(n!==null&&(e=n.child,e!==null)){n.child=null;do n=e.sibling,e.sibling=null,e=n;while(e!==null)}}function Qo(e){var n=e.deletions;if((e.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var s=n[a];Sn=s,Mv(s,e)}xv(e)}if(e.subtreeFlags&10256)for(e=e.child;e!==null;)Sv(e),e=e.sibling}function Sv(e){switch(e.tag){case 0:case 11:case 15:Qo(e),e.flags&2048&&Xa(9,e,e.return);break;case 3:Qo(e);break;case 12:Qo(e);break;case 22:var n=e.stateNode;e.memoizedState!==null&&n._visibility&2&&(e.return===null||e.return.tag!==13)?(n._visibility&=-3,Cu(e)):Qo(e);break;default:Qo(e)}}function Cu(e){var n=e.deletions;if((e.flags&16)!==0){if(n!==null)for(var a=0;a<n.length;a++){var s=n[a];Sn=s,Mv(s,e)}xv(e)}for(e=e.child;e!==null;){switch(n=e,n.tag){case 0:case 11:case 15:Xa(8,n,n.return),Cu(n);break;case 22:a=n.stateNode,a._visibility&2&&(a._visibility&=-3,Cu(n));break;default:Cu(n)}e=e.sibling}}function Mv(e,n){for(;Sn!==null;){var a=Sn;switch(a.tag){case 0:case 11:case 15:Xa(8,a,n);break;case 23:case 22:if(a.memoizedState!==null&&a.memoizedState.cachePool!==null){var s=a.memoizedState.cachePool.pool;s!=null&&s.refCount++}break;case 24:No(a.memoizedState.cache)}if(s=a.child,s!==null)s.return=a,Sn=s;else e:for(a=e;Sn!==null;){s=Sn;var u=s.sibling,f=s.return;if(fv(s),s===a){Sn=null;break e}if(u!==null){u.return=f,Sn=u;break e}Sn=f}}}var AM={getCacheForType:function(e){var n=En(cn),a=n.data.get(e);return a===void 0&&(a=e(),n.data.set(e,a)),a},cacheSignal:function(){return En(cn).controller.signal}},wM=typeof WeakMap=="function"?WeakMap:Map,Ct=0,Ft=null,_t=null,xt=0,Ut=0,ti=null,qa=!1,Ms=!1,Dh=!1,da=0,rn=0,Ya=0,Or=0,Du=0,ni=0,Es=0,Ko=null,Yn=null,Lh=!1,Lu=0,Ev=0,Uu=1/0,Nu=null,Za=null,$t=0,wi=null,Pr=null,Wi=0,Uh=0,Nh=null,bv=null,bs=null,Ts=null,As=null,Jo=0,Ou=null;function ii(){return(Ct&2)!==0&&xt!==0?xt&-xt:Ae.T!==null?jh():ot()}function Tv(){if(ni===0)if((xt&536870912)===0||mt){var e=Ji;Ji<<=1,(Ji&3932160)===0&&(Ji=262144),ni=e}else ni=536870912;return e=bn.current,e!==null&&(e.flags|=32),ni}function ws(e,n){if(n!=null){var a=e.stateNode,s=a.ref;s===null&&(s=a.ref=r0(ia(e.memoizedProps,a))),Ts===null&&(Ts=[]),Ts.push(n.bind(null,s))}}function Zn(e,n,a){(e===Ft&&(Ut===2||Ut===9)||e.cancelPendingCommit!==null)&&(Rs(e,0),Qa(e,xt,ni,!1)),ye(e,a),((Ct&2)===0||e!==Ft)&&(e===Ft&&((Ct&2)===0&&(Or|=a),rn===4&&Qa(e,xt,ni,!1)),qi(e))}function Av(e,n,a){if((Ct&6)!==0)throw Error(r(327));var s=!a&&(n&127)===0&&(n&e.expiredLanes)===0||mr(e,n),u=s?DM(e,n):Ph(e,n,!0),f=s;do{if(u===0){Ms&&!s&&Qa(e,n,0,!1);break}else{if(a=e.current.alternate,f&&!RM(a)){u=Ph(e,n,!1),f=!1;continue}if(u===2){if(f=n,e.errorRecoveryDisabledLanes&f)var y=0;else y=e.pendingLanes&-536870913,y=y!==0?y:y&536870912?536870912:0;if(y!==0){n=y;e:{var E=e;u=Ko;var I=E.current.memoizedState.isDehydrated;if(I&&(Rs(E,y).flags|=256),y=Ph(E,y,!1),y!==2&&y!==6){if(Dh&&!I){E.errorRecoveryDisabledLanes|=f,Or|=f,u=4;break e}f=Yn,Yn=u,f!==null&&(Yn===null?Yn=f:Yn.push.apply(Yn,f))}u=y}if(f=!1,u!==2)continue}}if(u===1){Rs(e,0),Qa(e,n,0,!0);break}e:{switch(s=e,f=u,f){case 0:case 1:throw Error(r(345));case 4:if((n&4194048)!==n&&(n&62914560)!==n)break;case 6:Qa(s,n,ni,!qa);break e;case 2:Yn=null;break;case 3:case 5:break;default:throw Error(r(329))}if((n&62914560)===n&&(u=Lu+300-V(),10<u)){if(Qa(s,n,ni,!qa),Jr(s,0,!0)!==0)break e;Wi=n,s.timeoutHandle=ed(wv.bind(null,s,a,Yn,Nu,Lh,n,ni,Or,Es,qa,f,"Throttled",-0,0),u);break e}wv(s,a,Yn,Nu,Lh,n,ni,Or,Es,qa,f,null,-0,0)}}break}while(!0);qi(e)}function wv(e,n,a,s,u,f,y,E,I,Q,le,Ee,q,ae){e.timeoutHandle=-1;var Ge=n.subtreeFlags,Ze=(f&335544064)===f;if(Ee=null,(Ze||Ge&8192||(Ge&16785408)===16785408)&&(Ee={stylesheets:null,count:0,imgCount:0,imgBytes:0,suspenseyImages:[],waitingForImages:!0,waitingForViewTransition:!1,unsuspend:Ii},ei=null,yv(n,f,Ee),Ze&&(Ge=Ee,Ze=e.containerInfo,Ze=(Ze.nodeType===9?Ze:Ze.ownerDocument).__reactViewTransition,Ze!=null&&(Ge.count++,Ge.waitingForViewTransition=!0,Ge=sl.bind(Ge),Ze.finished.then(Ge,Ge))),Ge=(f&62914560)===f?Lu-V():(f&4194048)===f?Ev-V():0,Ge=UE(Ee,Ge),Ge!==null)){Wi=f,e.cancelPendingCommit=Ge(Pv.bind(null,e,n,f,a,s,u,y,E,I,Q,le,Ee,null,q,ae)),Qa(e,f,y,!Q);return}Pv(e,n,f,a,s,u,y,E,I,Q,le,Ee)}function RM(e){for(var n=e;;){var a=n.tag;if((a===0||a===11||a===15)&&n.flags&16384&&(a=n.updateQueue,a!==null&&(a=a.stores,a!==null)))for(var s=0;s<a.length;s++){var u=a[s],f=u.getSnapshot;u=u.value;try{if(!Jn(f(),u))return!1}catch{return!1}}if(a=n.child,n.subtreeFlags&16384&&a!==null)a.return=n,n=a;else{if(n===e)break;for(;n.sibling===null;){if(n.return===null||n.return===e)return!0;n=n.return}n.sibling.return=n.return,n=n.sibling}}return!0}function Qa(e,n,a,s){n=U(e,n),n&=~Du,n&=~Or,e.suspendedLanes|=n,e.pingedLanes&=~n,s&&(e.warmLanes|=n),s=e.expirationTimes;for(var u=n;0<u;){var f=31-Dn(u),y=1<<f;s[f]=-1,u&=~y}a!==0&&et(e,a,n)}function Pu(){return(Ct&6)===0?($o(0),!1):!0}function Oh(){if(_t!==null){if(Ut===0)var e=_t.return;else e=_t,oa=Mr=null,Vf(e),ps=null,zo=0,e=_t;for(;e!==null;)Qg(e.alternate,e),e=e.return;_t=null}}function Rs(e,n){var a=e.timeoutHandle;return a!==-1&&(e.timeoutHandle=-1,JM(a)),a=e.cancelPendingCommit,a!==null&&(e.cancelPendingCommit=null,a()),Wi=0,Oh(),Ft=e,_t=a=ra(e.current,null),xt=n,Ut=0,ti=null,qa=!1,Ms=mr(e,n),Dh=!1,Es=ni=Du=Or=Ya=rn=0,Yn=Ko=null,Lh=!1,da=U(e,n),jl(),a}function Rv(e,n){lt=null,Ae.H=pu,n===ds||n===eu?(n=Pm(),Ut=3):n===Cf?(n=Pm(),Ut=4):Ut=n===ih?8:n!==null&&typeof n=="object"&&typeof n.then=="function"?6:1,ti=n,_t===null&&(rn=1,mu(e,ci(n,e.current)))}function Cv(){var e=bn.current;return e===null?!0:(xt&4194048)===xt?Ln===null:(xt&62914560)===xt||(xt&536870912)!==0?e===Ln:!1}function Dv(){var e=Ae.H;return Ae.H=pu,e===null?pu:e}function Lv(){var e=Ae.A;return Ae.A=AM,e}function zu(){rn=4,qa||(xt&4194048)!==xt&&bn.current!==null||(Ms=!0),(Ya&134217727)===0&&(Or&134217727)===0||Ft===null||Qa(Ft,xt,ni,!1)}function Ph(e,n,a){var s=Ct;Ct|=2;var u=Dv(),f=Lv();(Ft!==e||xt!==n)&&(Nu=null,Rs(e,n)),n=!1;var y=rn;e:do try{if(Ut!==0&&_t!==null){var E=_t,I=ti;switch(Ut){case 8:Oh(),y=6;break e;case 3:case 2:case 9:case 6:bn.current===null&&(n=!0);var Q=Ut;if(Ut=0,ti=null,Cs(e,E,I,Q),a&&Ms){y=0;break e}break;default:Q=Ut,Ut=0,ti=null,Cs(e,E,I,Q)}}CM(),y=rn;break}catch(le){Rv(e,le)}while(!0);return n&&e.shellSuspendCounter++,oa=Mr=null,Ct=s,Ae.H=u,Ae.A=f,_t===null&&(Ft=null,xt=0,jl()),y}function CM(){for(;_t!==null;)Uv(_t)}function DM(e,n){var a=Ct;Ct|=2;var s=Dv(),u=Lv();Ft!==e||xt!==n?(Nu=null,Uu=V()+500,Rs(e,n)):Ms=mr(e,n);e:do try{if(Ut!==0&&_t!==null){n=_t;var f=ti;t:switch(Ut){case 1:Ut=0,ti=null,Cs(e,n,f,1);break;case 2:case 9:if(Nm(f)){Ut=0,ti=null,Nv(n);break}n=function(){Ut!==2&&Ut!==9||Ft!==e||(Ut=7),qi(e)},f.then(n,n);break e;case 3:Ut=7;break e;case 4:Ut=5;break e;case 7:Nm(f)?(Ut=0,ti=null,Nv(n)):(Ut=0,ti=null,Cs(e,n,f,7));break;case 5:var y=null;switch(_t.tag){case 26:y=_t.memoizedState;case 5:case 27:var E=_t;if(y?b0(y):E.stateNode.complete){Ut=0,ti=null;var I=E.sibling;if(I!==null)_t=I;else{var Q=E.return;Q!==null?(_t=Q,Iu(Q)):_t=null}break t}}Ut=0,ti=null,Cs(e,n,f,5);break;case 6:Ut=0,ti=null,Cs(e,n,f,6);break;case 8:Oh(),rn=6;break e;default:throw Error(r(462))}}LM();break}catch(le){Rv(e,le)}while(!0);return oa=Mr=null,Ae.H=s,Ae.A=u,Ct=a,_t!==null?0:(Ft=null,xt=0,jl(),rn)}function LM(){for(;_t!==null&&!rt();)Uv(_t)}function Uv(e){var n=Yg(e.alternate,e,da);e.memoizedProps=e.pendingProps,n===null?Iu(e):_t=n}function Nv(e){var n=e,a=n.alternate;switch(n.tag){case 15:case 0:n=Gg(a,n,n.pendingProps,n.type,void 0,xt);break;case 11:n=Gg(a,n,n.pendingProps,n.type.render,n.ref,xt);break;case 5:Vf(n);var s=n;s===yn&&(mt?(Zl(s),s.tag===5&&s.stateNode!=null&&(Gt=s.stateNode)):(Zl(s),mt=!0));default:Qg(a,n),n=_t=Mm(n,da),n=Yg(a,n,da)}e.memoizedProps=e.pendingProps,n===null?Iu(e):_t=n}function Cs(e,n,a,s){oa=Mr=null,Vf(n),ps=null,zo=0;var u=n.return;try{if(_M(e,u,n,a,xt)){rn=1,mu(e,ci(a,e.current)),_t=null;return}}catch(f){if(u!==null)throw _t=u,f;rn=1,mu(e,ci(a,e.current)),_t=null;return}n.flags&32768?(mt||s===1?e=!0:Ms||(xt&536870912)!==0?e=!1:(qa=e=!0,(s===2||s===9||s===3||s===6)&&(s=bn.current,s!==null&&s.tag===13&&(s.flags|=16384))),Ov(n,e)):Iu(n)}function Iu(e){var n=e;do{if((n.flags&32768)!==0){Ov(n,qa);return}e=n.return;var a=MM(n.alternate,n,da);if(a!==null){_t=a;return}if(n=n.sibling,n!==null){_t=n;return}_t=n=e}while(n!==null);rn===0&&(rn=5)}function Ov(e,n){do{var a=EM(e.alternate,e);if(a!==null){a.flags&=32767,_t=a;return}if(a=e.return,a!==null&&(a.flags|=32768,a.subtreeFlags=0,a.deletions=null),!n&&(e=e.sibling,e!==null)){_t=e;return}_t=e=a}while(e!==null);rn=6,_t=null}function Pv(e,n,a,s,u,f,y,E,I,Q,le,Ee){e.cancelPendingCommit=null;do Bu();while($t!==0);if((Ct&6)!==0)throw Error(r(327));if(n!==null){if(n===e.current)throw Error(r(177));e===Ft&&(_t=Ft=null,xt=0),Pr=n,wi=e,Wi=a,Nh=u,bv=s,UM(e,n,a,y,E,I,Ee)}}function UM(e,n,a,s,u,f,y){var E=n.lanes|n.childLanes;if(Uh=E,E|=gf,Ye(e,a,E,s,u,f),Ts=null,(a&335544064)===a?(As=sM(e),s=10262):(As=null,s=10256),(n.subtreeFlags&s)!==0||(n.flags&s)!==0?(e.callbackNode=null,e.callbackPriority=0,BM(Ie,function(){return Fh(),null})):(e.callbackNode=null,e.callbackPriority=0),Eu=!1,s=(n.flags&13878)!==0,(n.subtreeFlags&13878)!==0||s){s=Ae.T,Ae.T=null,u=j.p,j.p=2,f=Ct,Ct|=4;try{bM(e,n,a)}finally{Ct=f,j.p=u,Ae.T=s}}$t=1,Eu?bs=aE(y,e.containerInfo,As,zh,Ih,OM,Bh,Fh,NM):(zh(),Ih(),Bh())}function NM(e){if($t!==0){var n=wi.onRecoverableError;n(e,{componentStack:null})}}function OM(){$t===3&&($t=0,vv(Pr,wi),$t=4)}function zh(){if($t===1){$t=0;var e=wi,n=Pr,a=Wi,s=(n.flags&13878)!==0;if((n.subtreeFlags&13878)!==0||s){s=Ae.T,Ae.T=null;var u=j.p;j.p=2;var f=Ct;Ct|=4;try{Yo=Au=!1,mv(n,e,a),a=Kh;var y=hm(e.containerInfo),E=a.focusedElem,I=a.selectionRange;if(y!==E&&E&&E.ownerDocument&&fm(E.ownerDocument.documentElement,E)){if(I!==null&&ff(E)){var Q=I.start,le=I.end;if(le===void 0&&(le=Q),"selectionStart"in E)E.selectionStart=Q,E.selectionEnd=Math.min(le,E.value.length);else{var Ee=E.ownerDocument||document,q=Ee&&Ee.defaultView||window;if(q.getSelection){var ae=q.getSelection(),Ge=E.textContent.length,Ze=Math.min(I.start,Ge),ut=I.end===void 0?Ze:Math.min(I.end,Ge);!ae.extend&&Ze>ut&&(y=ut,ut=Ze,Ze=y);var Z=cm(E,Ze),G=cm(E,ut);if(Z&&G&&(ae.rangeCount!==1||ae.anchorNode!==Z.node||ae.anchorOffset!==Z.offset||ae.focusNode!==G.node||ae.focusOffset!==G.offset)){var ne=Ee.createRange();ne.setStart(Z.node,Z.offset),ae.removeAllRanges(),Ze>ut?(ae.addRange(ne),ae.extend(G.node,G.offset)):(ne.setEnd(G.node,G.offset),ae.addRange(ne))}}}}for(Ee=[],ae=E;ae=ae.parentNode;)ae.nodeType===1&&Ee.push({element:ae,left:ae.scrollLeft,top:ae.scrollTop});for(typeof E.focus=="function"&&E.focus(),E=0;E<Ee.length;E++){var Me=Ee[E];Me.element.scrollLeft=Me.left,Me.element.scrollTop=Me.top}}Is=!!Qh,Kh=Qh=null}finally{Ct=f,j.p=u,Ae.T=s}}e.current=n,$t=2}}function Ih(){if($t===2){$t=0;var e=wi,n=Pr,a=(n.flags&8772)!==0;if((n.subtreeFlags&8772)!==0||a){a=Ae.T,Ae.T=null;var s=j.p;j.p=2;var u=Ct;Ct|=4;try{uv(e,n.alternate,n)}finally{Ct=u,j.p=s,Ae.T=a}}$t=3}}function Bh(){if($t===4||$t===3){$t=0;var e=bs;bs=null,vt();var n=wi,a=Pr,s=Wi,u=bv,f=(s&335544064)===s?10262:10256;if((a.subtreeFlags&f)!==0||(a.flags&f)!==0?$t=5:($t=0,Pr=wi=null,zv(n,n.pendingLanes)),f=n.pendingLanes,f===0&&(Za=null),tt(s),a=a.stateNode,Xt&&typeof Xt.onCommitFiberRoot=="function")try{Xt.onCommitFiberRoot(wt,a,void 0,(a.current.flags&128)===128)}catch{}if(u!==null){a=Ae.T,f=j.p,j.p=2,Ae.T=null;try{for(var y=n.onRecoverableError,E=0;E<u.length;E++){var I=u[E];y(I.value,{componentStack:I.stack})}}finally{Ae.T=a,j.p=f}}if(u=Ts,y=As,As=null,u!==null&&(Ts=null,y===null&&(y=[]),e!==null))for(I=0;I<u.length;I++)a=(0,u[I])(y),a!==void 0&&e.finished.finally(a);(Wi&3)!==0&&Bu(),qi(n),f=n.pendingLanes,(s&261930)!==0&&(f&42)!==0?n===Ou?Jo++:(Jo=0,Ou=n):(Jo=0,Ou=null),$o(0)}}function zv(e,n){(e.pooledCacheLanes&=n)===0&&(n=e.pooledCache,n!=null&&(e.pooledCache=null,No(n)))}function Bu(){return bs!==null&&(bs.skipTransition(),bs=null),zh(),Ih(),Bh(),Fh()}function Fh(){if($t!==5)return!1;var e=wi,n=Uh;Uh=0;var a=tt(Wi),s=Ae.T,u=j.p;try{j.p=32>a?32:a,Ae.T=null,a=Nh,Nh=null;var f=wi,y=Wi;if($t=0,Pr=wi=null,Wi=0,(Ct&6)!==0)throw Error(r(331));var E=Ct;if(Ct|=4,Sv(f.current),_v(f,f.current,y,a),Ct=E,$o(0,!1),Xt&&typeof Xt.onPostCommitFiberRoot=="function")try{Xt.onPostCommitFiberRoot(wt,f)}catch{}return!0}finally{j.p=u,Ae.T=s,zv(e,n)}}function Iv(e,n,a){n=ci(a,n),n=nh(e.stateNode,n,2),e=Ga(e,n,2),e!==null&&(ye(e,2),qi(e))}function Nt(e,n,a){if(e.tag===3)Iv(e,e,a);else for(;n!==null;){if(n.tag===3){Iv(n,e,a);break}else if(n.tag===1){var s=n.stateNode;if(typeof n.type.getDerivedStateFromError=="function"||typeof s.componentDidCatch=="function"&&(Za===null||!Za.has(s))){e=ci(a,e),a=Ng(2),s=Ga(n,a,2),s!==null&&(Og(a,s,n,e),ye(s,2),qi(s));break}}n=n.return}}function Hh(e,n,a){var s=e.pingCache;if(s===null){s=e.pingCache=new wM;var u=new Set;s.set(n,u)}else u=s.get(n),u===void 0&&(u=new Set,s.set(n,u));u.has(a)||(Dh=!0,u.add(a),e=PM.bind(null,e,n,a),n.then(e,e))}function PM(e,n,a){var s=e.pingCache;s!==null&&s.delete(n),e.pingedLanes|=e.suspendedLanes&a,e.warmLanes&=~a,Ft===e&&(xt&a)===a&&((rn===4||rn===3&&(xt&62914560)===xt&&300>V()-Lu)&&(Ct&2)===0?Rs(e,0):Du|=a,Es===xt&&(Es=0)),qi(e)}function Bv(e,n){n===0&&(n=Se()),e=yr(e,n),e!==null&&(ye(e,n),qi(e))}function zM(e){var n=e.memoizedState,a=0;n!==null&&(a=n.retryLane),Bv(e,a)}function IM(e,n){var a=0;switch(e.tag){case 31:case 13:var s=e.stateNode,u=e.memoizedState;u!==null&&(a=u.retryLane);break;case 19:s=e.stateNode;break;case 22:s=e.stateNode._retryCache;break;default:throw Error(r(314))}s!==null&&s.delete(n),Bv(e,a)}function BM(e,n){return Fe(e,n)}var Ds=null,Ls=null,Gh=!1,Fu=!1,Vh=!1,Ka=0;function qi(e){e!==Ls&&e.next===null&&(Ls===null?Ds=Ls=e:Ls=Ls.next=e),Fu=!0,Gh||(Gh=!0,HM())}function $o(e,n){if(!Vh&&Fu){Vh=!0;do for(var a=!1,s=Ds;s!==null;){if(e!==0){var u=s.pendingLanes;if(u===0)var f=0;else{var y=s.suspendedLanes,E=s.pingedLanes;f=(1<<31-Dn(42|e)+1)-1,f&=u&~(y&~E),f=f&201326741?f&201326741|1:f?f|2:0}f!==0&&(a=!0,Vv(s,f))}else f=xt,f=Jr(s,s===Ft?f:0,s.cancelPendingCommit!==null||s.timeoutHandle!==-1),(f&3)===0||mr(s,f)||(a=!0,Vv(s,f));s=s.next}while(a);Vh=!1}}function FM(){Fv()}function Fv(){Fu=Gh=!1;var e=0;Ka!==0&&KM()&&(e=Ka);for(var n=V(),a=null,s=Ds;s!==null;){var u=s.next,f=Hv(s,n);f===0?(s.next=null,a===null?Ds=u:a.next=u,u===null&&(Ls=a)):(a=s,(e!==0||(f&3)!==0)&&(Fu=!0)),s=u}$t!==0&&$t!==5||$o(e),Ka!==0&&(Ka=0)}function Hv(e,n){for(var a=e.suspendedLanes,s=e.pingedLanes,u=e.expirationTimes,f=e.pendingLanes&-62914561;0<f;){var y=31-Dn(f),E=1<<y,I=u[y];I===-1?((E&a)===0||(E&s)!==0)&&(u[y]=ue(E,n)):I<=n&&(e.expiredLanes|=E),f&=~E}if(n=Ft,a=xt,a=Jr(e,e===n?a:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),s=e.callbackNode,a===0||e===n&&(Ut===2||Ut===9)||e.cancelPendingCommit!==null)return s!==null&&s!==null&&Ve(s),e.callbackNode=null,e.callbackPriority=0;if((a&3)===0||mr(e,a)){if(n=a&-a,n===e.callbackPriority)return n;switch(s!==null&&Ve(s),tt(a)){case 2:case 8:a=Le;break;case 32:a=Ie;break;case 268435456:a=Et;break;default:a=Ie}return s=Gv.bind(null,e),a=Fe(a,s),e.callbackPriority=n,e.callbackNode=a,n}return s!==null&&s!==null&&Ve(s),e.callbackPriority=2,e.callbackNode=null,2}function Gv(e,n){if($t!==0&&$t!==5)return e.callbackNode=null,e.callbackPriority=0,null;var a=e.callbackNode;if(Bu()&&e.callbackNode!==a)return null;var s=xt;return s=Jr(e,e===Ft?s:0,e.cancelPendingCommit!==null||e.timeoutHandle!==-1),s===0?null:(Av(e,s,n),Hv(e,V()),e.callbackNode!=null&&e.callbackNode===a?Gv.bind(null,e):null)}function Vv(e,n){if(Bu())return null;Av(e,n,!0)}function HM(){$M(function(){(Ct&6)!==0?Fe(ge,FM):Fv()})}function jh(){if(Ka===0){var e=Tr;e===0&&(e=dr,dr<<=1,(dr&261888)===0&&(dr=256)),Ka=e}return Ka}function jv(e){return e==null||typeof e=="symbol"||typeof e=="boolean"?null:typeof e=="function"?e:Pl(e)}function GM(e,n,a,s,u){if(n==="submit"&&a&&a.stateNode===u){var f=jv((u[qt]||null).action),y=s.submitter;y&&(n=(n=y[qt]||null)?jv(n.formAction):y.getAttribute("formAction"),n!==null&&(f=n,y=null));var E=new Fl("action","action",null,s,u);e.push({event:E,listeners:[{instance:null,listener:function(){if(s.defaultPrevented){if(Ka!==0){var I=new FormData(u,y);Kf(a,{pending:!0,data:I,method:u.method,action:f},null,I)}}else typeof f=="function"&&(E.preventDefault(),I=new FormData(u,y),Kf(a,{pending:!0,data:I,method:u.method,action:f},f,I))},currentTarget:u}]})}}for(var kh=0;kh<mf.length;kh++){var Xh=mf[kh],VM=Xh.toLowerCase(),jM=Xh[0].toUpperCase()+Xh.slice(1);Ei(VM,"on"+jM)}Ei(mm,"onAnimationEnd"),Ei(gm,"onAnimationIteration"),Ei(vm,"onAnimationStart"),Ei("dblclick","onDoubleClick"),Ei("focusin","onFocus"),Ei("focusout","onBlur"),Ei(JS,"onTransitionRun"),Ei($S,"onTransitionStart"),Ei(eM,"onTransitionCancel"),Ei(_m,"onTransitionEnd"),$r("onMouseEnter",["mouseout","mouseover"]),$r("onMouseLeave",["mouseout","mouseover"]),$r("onPointerEnter",["pointerout","pointerover"]),$r("onPointerLeave",["pointerout","pointerover"]),gr("onChange","change click focusin focusout input keydown keyup selectionchange".split(" ")),gr("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" ")),gr("onBeforeInput",["compositionend","keypress","textInput","paste"]),gr("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" ")),gr("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" ")),gr("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var el="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),kM=new Set("beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(el));function kv(e,n){n=(n&4)!==0;for(var a=0;a<e.length;a++){var s=e[a],u=s.event;s=s.listeners;e:{var f=void 0;if(n)for(var y=s.length-1;0<=y;y--){var E=s[y],I=E.instance,Q=E.currentTarget;if(E=E.listener,I!==f&&u.isPropagationStopped())break e;f=E,u.currentTarget=Q;try{f(u)}catch(le){Vl(le)}u.currentTarget=null,f=I}else for(y=0;y<s.length;y++){if(E=s[y],I=E.instance,Q=E.currentTarget,E=E.listener,I!==f&&u.isPropagationStopped())break e;f=E,u.currentTarget=Q;try{f(u)}catch(le){Vl(le)}u.currentTarget=null,f=I}}}}function yt(e,n){var a=n[pt];a===void 0&&(a=n[pt]=new Set);var s=e+"__bubble";a.has(s)||(Xv(n,e,2,!1),a.add(s))}function Wh(e,n,a){var s=0;n&&(s|=4),Xv(a,e,s,n)}var Hu="_reactListening"+Math.random().toString(36).slice(2);function qh(e){if(!e[Hu]){e[Hu]=!0,So.forEach(function(a){a!=="selectionchange"&&(kM.has(a)||Wh(a,!1,e),Wh(a,!0,e))});var n=e.nodeType===9?e:e.ownerDocument;n===null||n[Hu]||(n[Hu]=!0,Wh("selectionchange",!1,n))}}function Xv(e,n,a,s){switch(O0(n)){case 2:var u=zE;break;case 8:u=IE;break;default:u=dd}a=u.bind(null,n,a,e),u=void 0,!ef||n!=="touchstart"&&n!=="touchmove"&&n!=="wheel"||(u=!0),s?u!==void 0?e.addEventListener(n,a,{capture:!0,passive:u}):e.addEventListener(n,a,!0):u!==void 0?e.addEventListener(n,a,{passive:u}):e.addEventListener(n,a,!1)}function Yh(e,n,a,s,u){var f=s;if((n&1)===0&&(n&2)===0&&s!==null)e:for(;;){if(s===null)return;var y=s.tag;if(y===3||y===4){var E=s.stateNode.containerInfo;if(E===u)break;if(y===4)for(y=s.return;y!==null;){var I=y.tag;if((I===3||I===4)&&y.stateNode.containerInfo===u)return;y=y.return}for(;E!==null;){if(y=Jt(E),y===null)return;if(I=y.tag,I===5||I===6||I===26||I===27){s=f=y;continue e}E=E.parentNode}}s=s.return}Xp(function(){var Q=f,le=Jc(a),Ee=[];e:{var q=ym.get(e);if(q!==void 0){var ae=Fl,Ge=e;switch(e){case"keypress":if(Il(a)===0)break e;case"keydown":case"keyup":ae=RS;break;case"focusin":Ge="focus",ae=rf;break;case"focusout":Ge="blur",ae=rf;break;case"beforeblur":case"afterblur":ae=rf;break;case"click":if(a.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":ae=Yp;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":ae=gS;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":ae=NS;break;case mm:case gm:case vm:ae=yS;break;case _m:ae=PS;break;case"scroll":case"scrollend":ae=pS;break;case"wheel":ae=IS;break;case"copy":case"cut":case"paste":ae=SS;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":ae=Qp;break;case"submit":ae=LS;break;case"toggle":case"beforetoggle":ae=FS}var Ze=(n&4)!==0,ut=!Ze&&(e==="scroll"||e==="scrollend"),Z=Ze?q!==null?q+"Capture":null:q;Ze=[];for(var G=Q,ne;G!==null;){var Me=G;if(ne=Me.stateNode,Me=Me.tag,Me!==5&&Me!==26&&Me!==27||ne===null||Z===null||(Me=Mo(G,Z),Me!=null&&Ze.push(tl(G,Me,ne))),ut)break;G=G.return}0<Ze.length&&(q=new ae(q,Ge,null,a,le),Ee.push({event:q,listeners:Ze}))}}if((n&7)===0){e:{if(ae=e==="mouseover"||e==="pointerover",q=e==="mouseout"||e==="pointerout",ae&&a!==Kc&&(Ge=a.relatedTarget||a.fromElement)&&(Jt(Ge)||Ge[Bt]))break e;(q||ae)&&(Ge=le.window===le?le:(ae=le.ownerDocument)?ae.defaultView||ae.parentWindow:window,q?(ae=a.relatedTarget||a.toElement,q=Q,ae=ae?Jt(ae):null,ae!==null&&(ut=c(ae),Ze=ae.tag,ae!==ut||Ze!==5&&Ze!==27&&Ze!==6)&&(ae=null)):(q=null,ae=Q),q!==ae&&(Ze=Yp,Me="onMouseLeave",Z="onMouseEnter",G="mouse",(e==="pointerout"||e==="pointerover")&&(Ze=Qp,Me="onPointerLeave",Z="onPointerEnter",G="pointer"),ut=q==null?Ge:ea(q),ne=ae==null?Ge:ea(ae),Ge=new Ze(Me,G+"leave",q,a,le),Ge.target=ut,Ge.relatedTarget=ne,Me=null,Jt(le)===Q&&(Ze=new Ze(Z,G+"enter",ae,a,le),Ze.target=ne,Ze.relatedTarget=ut,Me=Ze),ut=Me,Ze=q&&ae?H(q,ae,XM):null,q!==null&&Wv(Ee,Ge,q,Ze,!1),ae!==null&&ut!==null&&Wv(Ee,ut,ae,Ze,!0)))}e:{if(q=Q?ea(Q):window,ae=q.nodeName&&q.nodeName.toLowerCase(),ae==="select"||ae==="input"&&q.type==="file")var We=am;else if(nm(q))if(rm)We=ZS;else{We=qS;var St=WS}else ae=q.nodeName,!ae||ae.toLowerCase()!=="input"||q.type!=="checkbox"&&q.type!=="radio"?Q&&Qc(Q.elementType)&&(We=am):We=YS;if(We&&(We=We(e,Q))){im(Ee,We,a,le);break e}St&&St(e,q,Q)}switch(St=Q?ea(Q):window,e){case"focusin":(nm(St)||St.contentEditable==="true")&&(rs=St,hf=Q,Do=null);break;case"focusout":Do=hf=rs=null;break;case"mousedown":df=!0;break;case"contextmenu":case"mouseup":case"dragend":df=!1,dm(Ee,a,le);break;case"selectionchange":if(KS)break;case"keydown":case"keyup":dm(Ee,a,le)}var Je;if(of)e:{switch(e){case"compositionstart":var nt="onCompositionStart";break e;case"compositionend":nt="onCompositionEnd";break e;case"compositionupdate":nt="onCompositionUpdate";break e}nt=void 0}else as?em(e,a)&&(nt="onCompositionEnd"):e==="keydown"&&a.keyCode===229&&(nt="onCompositionStart");nt&&(Kp&&a.locale!=="ko"&&(as||nt!=="onCompositionStart"?nt==="onCompositionEnd"&&as&&(Je=Wp()):(Ua=le,tf="value"in Ua?Ua.value:Ua.textContent,as=!0)),St=Gu(Q,nt),0<St.length&&(nt=new Zp(nt,e,null,a,le),Ee.push({event:nt,listeners:St}),Je?nt.data=Je:(Je=tm(a),Je!==null&&(nt.data=Je)))),(Je=GS?VS(e,a):jS(e,a))&&(nt=Gu(Q,"onBeforeInput"),0<nt.length&&(St=new Zp("onBeforeInput","beforeinput",null,a,le),Ee.push({event:St,listeners:nt}),St.data=Je)),GM(Ee,e,Q,a,le)}kv(Ee,n)})}function tl(e,n,a){return{instance:e,listener:n,currentTarget:a}}function Gu(e,n){for(var a=n+"Capture",s=[];e!==null;){var u=e,f=u.stateNode;if(u=u.tag,u!==5&&u!==26&&u!==27||f===null||(u=Mo(e,a),u!=null&&s.unshift(tl(e,u,f)),u=Mo(e,n),u!=null&&s.push(tl(e,u,f))),e.tag===3)return s;e=e.return}return[]}function XM(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5&&e.tag!==27);return e||null}function Wv(e,n,a,s,u){for(var f=n._reactName,y=[];a!==null&&a!==s;){var E=a,I=E.alternate,Q=E.stateNode;if(E=E.tag,I!==null&&I===s)break;E!==5&&E!==26&&E!==27||Q===null||(I=Q,u?(Q=Mo(a,f),Q!=null&&y.unshift(tl(a,Q,I))):u||(Q=Mo(a,f),Q!=null&&y.push(tl(a,Q,I)))),a=a.return}y.length!==0&&e.push({event:n,listeners:y})}var WM=/\r\n?/g,qM=/\u0000|\uFFFD/g;function qv(e){return(typeof e=="string"?e:""+e).replace(WM,`
`).replace(qM,"")}function Yv(e,n){return n=qv(n),qv(e)===n}function Ot(e,n,a,s,u,f){switch(a){case"children":if(typeof s=="string")n==="body"||n==="textarea"&&s===""||ts(e,s);else if(typeof s=="number"||typeof s=="bigint")n!=="body"&&ts(e,""+s);else return;break;case"className":Ol(e,"class",s);break;case"tabIndex":Ol(e,"tabindex",s);break;case"dir":case"role":case"viewBox":case"width":case"height":Ol(e,a,s);break;case"style":jp(e,s,f);return;case"data":if(n!=="object"){Ol(e,"data",s);break}case"src":case"href":if(s===""&&(n!=="a"||a!=="href")){e.removeAttribute(a);break}if(s==null||typeof s=="function"||typeof s=="symbol"||typeof s=="boolean"){e.removeAttribute(a);break}s=Pl(s),e.setAttribute(a,s);break;case"action":case"formAction":if(typeof s=="function"){e.setAttribute(a,"javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')");break}else typeof f=="function"&&(a==="formAction"?(n!=="input"&&Ot(e,n,"name",u.name,u,null),Ot(e,n,"formEncType",u.formEncType,u,null),Ot(e,n,"formMethod",u.formMethod,u,null),Ot(e,n,"formTarget",u.formTarget,u,null)):(Ot(e,n,"encType",u.encType,u,null),Ot(e,n,"method",u.method,u,null),Ot(e,n,"target",u.target,u,null)));if(s==null||typeof s=="symbol"||typeof s=="boolean"){e.removeAttribute(a);break}s=Pl(s),e.setAttribute(a,s);break;case"onClick":s!=null&&(e.onclick=Ii);return;case"onScroll":s!=null&&yt("scroll",e);return;case"onScrollEnd":s!=null&&yt("scrollend",e);return;case"dangerouslySetInnerHTML":if(s!=null){if(typeof s!="object"||!("__html"in s))throw Error(r(61));if(a=s.__html,a!=null){if(u.children!=null)throw Error(r(60));(f!=null?f.__html:void 0)!==a&&(e.innerHTML=a)}}break;case"multiple":e.multiple=s&&typeof s!="function"&&typeof s!="symbol";break;case"muted":e.muted=s&&typeof s!="function"&&typeof s!="symbol";break;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"defaultValue":case"defaultChecked":case"innerHTML":case"ref":break;case"autoFocus":break;case"xlinkHref":if(s==null||typeof s=="function"||typeof s=="boolean"||typeof s=="symbol"){e.removeAttribute("xlink:href");break}a=Pl(s),e.setAttributeNS("http://www.w3.org/1999/xlink","xlink:href",a);break;case"contentEditable":case"spellCheck":case"draggable":case"value":case"autoReverse":case"externalResourcesRequired":case"focusable":case"preserveAlpha":s!=null&&typeof s!="function"&&typeof s!="symbol"?e.setAttribute(a,s):e.removeAttribute(a);break;case"inert":case"allowFullScreen":case"async":case"autoPlay":case"controls":case"credentialless":case"default":case"defer":case"disabled":case"disablePictureInPicture":case"disableRemotePlayback":case"formNoValidate":case"hidden":case"loop":case"noModule":case"noValidate":case"open":case"playsInline":case"readOnly":case"required":case"reversed":case"scoped":case"seamless":case"itemScope":s&&typeof s!="function"&&typeof s!="symbol"?e.setAttribute(a,""):e.removeAttribute(a);break;case"capture":case"download":s===!0?e.setAttribute(a,""):s!==!1&&s!=null&&typeof s!="function"&&typeof s!="symbol"?e.setAttribute(a,s):e.removeAttribute(a);break;case"cols":case"rows":case"size":case"span":s!=null&&typeof s!="function"&&typeof s!="symbol"&&!isNaN(s)&&1<=s?e.setAttribute(a,s):e.removeAttribute(a);break;case"rowSpan":case"start":s==null||typeof s=="function"||typeof s=="symbol"||isNaN(s)?e.removeAttribute(a):e.setAttribute(a,s);break;case"popover":yt("beforetoggle",e),yt("toggle",e),Nl(e,"popover",s);break;case"xlinkActuate":ta(e,"http://www.w3.org/1999/xlink","xlink:actuate",s);break;case"xlinkArcrole":ta(e,"http://www.w3.org/1999/xlink","xlink:arcrole",s);break;case"xlinkRole":ta(e,"http://www.w3.org/1999/xlink","xlink:role",s);break;case"xlinkShow":ta(e,"http://www.w3.org/1999/xlink","xlink:show",s);break;case"xlinkTitle":ta(e,"http://www.w3.org/1999/xlink","xlink:title",s);break;case"xlinkType":ta(e,"http://www.w3.org/1999/xlink","xlink:type",s);break;case"xmlBase":ta(e,"http://www.w3.org/XML/1998/namespace","xml:base",s);break;case"xmlLang":ta(e,"http://www.w3.org/XML/1998/namespace","xml:lang",s);break;case"xmlSpace":ta(e,"http://www.w3.org/XML/1998/namespace","xml:space",s);break;case"is":Nl(e,"is",s);break;case"innerText":case"textContent":return;default:if(!(2<a.length)||a[0]!=="o"&&a[0]!=="O"||a[1]!=="n"&&a[1]!=="N")a=hS.get(a)||a,Nl(e,a,s);else return}bt=!0}function Zh(e,n,a,s,u,f){switch(a){case"style":jp(e,s,f);return;case"dangerouslySetInnerHTML":if(s!=null){if(typeof s!="object"||!("__html"in s))throw Error(r(61));if(a=s.__html,a!=null){if(u.children!=null)throw Error(r(60));(f!=null?f.__html:void 0)!==a&&(e.innerHTML=a)}}break;case"children":if(typeof s=="string")ts(e,s);else if(typeof s=="number"||typeof s=="bigint")ts(e,""+s);else return;break;case"onScroll":s!=null&&yt("scroll",e);return;case"onScrollEnd":s!=null&&yt("scrollend",e);return;case"onClick":s!=null&&(e.onclick=Ii);return;case"suppressContentEditableWarning":case"suppressHydrationWarning":case"innerHTML":case"ref":return;case"innerText":case"textContent":return;default:if(!Np.hasOwnProperty(a))e:{if(a[0]==="o"&&a[1]==="n"&&(u=a.endsWith("Capture"),f=a.slice(2,u?a.length-7:void 0),n=e[qt]||null,n=n!=null?n[a]:null,typeof n=="function"&&e.removeEventListener(f,n,u),typeof s=="function")){typeof n!="function"&&n!==null&&(a in e?e[a]=null:e.hasAttribute(a)&&e.removeAttribute(a)),e.addEventListener(f,s,u);break e}bt=!0,a in e?e[a]=s:s===!0?e.setAttribute(a,""):Nl(e,a,s)}return}bt=!0}function wn(e,n,a){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"img":yt("error",e),yt("load",e);var s=!1,u=!1,f;for(f in a)if(a.hasOwnProperty(f)){var y=a[f];if(y!=null)switch(f){case"src":s=!0;break;case"srcSet":u=!0;break;case"children":case"dangerouslySetInnerHTML":throw Error(r(137,n));default:Ot(e,n,f,y,a,null)}}u&&Ot(e,n,"srcSet",a.srcSet,a,null),s&&Ot(e,n,"src",a.src,a,null);return;case"input":yt("invalid",e);var E=f=y=u=null,I=null,Q=null;for(s in a)if(a.hasOwnProperty(s)){var le=a[s];if(le!=null)switch(s){case"name":u=le;break;case"type":y=le;break;case"checked":I=le;break;case"defaultChecked":Q=le;break;case"value":f=le;break;case"defaultValue":E=le;break;case"children":case"dangerouslySetInnerHTML":if(le!=null)throw Error(r(137,n));break;default:Ot(e,n,s,le,a,null)}}Fp(e,f,E,I,Q,y,u,!1);return;case"select":yt("invalid",e),s=y=f=null;for(u in a)if(a.hasOwnProperty(u)&&(E=a[u],E!=null))switch(u){case"value":f=E;break;case"defaultValue":y=E;break;case"multiple":s=E;default:Ot(e,n,u,E,a,null)}n=f,a=y,e.multiple=!!s,n!=null?es(e,!!s,n,!1):a!=null&&es(e,!!s,a,!0);return;case"textarea":yt("invalid",e),f=u=s=null;for(y in a)if(a.hasOwnProperty(y)&&(E=a[y],E!=null))switch(y){case"value":s=E;break;case"defaultValue":u=E;break;case"children":f=E;break;case"dangerouslySetInnerHTML":if(E!=null)throw Error(r(91));break;default:Ot(e,n,y,E,a,null)}Gp(e,s,u,f);return;case"option":for(I in a)if(a.hasOwnProperty(I)&&(s=a[I],s!=null))switch(I){case"selected":e.selected=s&&typeof s!="function"&&typeof s!="symbol";break;default:Ot(e,n,I,s,a,null)}return;case"dialog":yt("beforetoggle",e),yt("toggle",e),yt("cancel",e),yt("close",e);break;case"iframe":case"object":yt("load",e);break;case"video":case"audio":for(s=0;s<el.length;s++)yt(el[s],e);break;case"image":yt("error",e),yt("load",e);break;case"details":yt("toggle",e);break;case"embed":case"source":case"link":yt("error",e),yt("load",e);case"area":case"base":case"br":case"col":case"hr":case"keygen":case"meta":case"param":case"track":case"wbr":case"menuitem":for(Q in a)if(a.hasOwnProperty(Q)&&(s=a[Q],s!=null))switch(Q){case"children":case"dangerouslySetInnerHTML":throw Error(r(137,n));default:Ot(e,n,Q,s,a,null)}return;default:if(Qc(n)){for(le in a)a.hasOwnProperty(le)&&(s=a[le],s!==void 0&&Zh(e,n,le,s,a,void 0));return}}for(E in a)a.hasOwnProperty(E)&&(s=a[E],s!=null&&Ot(e,n,E,s,a,null))}var YM={};function ZM(e,n,a,s){switch(n){case"div":case"span":case"svg":case"path":case"a":case"g":case"p":case"li":break;case"input":var u=null,f=null,y=null,E=null,I=null,Q=null,le=null;for(ae in a){var Ee=a[ae];if(a.hasOwnProperty(ae)&&Ee!=null)switch(ae){case"checked":break;case"value":break;case"defaultValue":I=Ee;default:s.hasOwnProperty(ae)||Ot(e,n,ae,null,s,Ee)}}for(var q in s){var ae=s[q];if(Ee=a[q],s.hasOwnProperty(q)&&(ae!=null||Ee!=null))switch(q){case"type":ae!==Ee&&(bt=!0),f=ae;break;case"name":ae!==Ee&&(bt=!0),u=ae;break;case"checked":ae!==Ee&&(bt=!0),Q=ae;break;case"defaultChecked":ae!==Ee&&(bt=!0),le=ae;break;case"value":ae!==Ee&&(bt=!0),y=ae;break;case"defaultValue":ae!==Ee&&(bt=!0),E=ae;break;case"children":case"dangerouslySetInnerHTML":if(ae!=null)throw Error(r(137,n));break;default:ae!==Ee&&Ot(e,n,q,ae,s,Ee)}}Yc(e,y,E,I,Q,le,f,u);return;case"select":ae=y=E=q=null;for(f in a)if(I=a[f],a.hasOwnProperty(f)&&I!=null)switch(f){case"value":break;case"multiple":ae=I;default:s.hasOwnProperty(f)||Ot(e,n,f,null,s,I)}for(u in s)if(f=s[u],I=a[u],s.hasOwnProperty(u)&&(f!=null||I!=null))switch(u){case"value":f!==I&&(bt=!0),q=f;break;case"defaultValue":f!==I&&(bt=!0),E=f;break;case"multiple":f!==I&&(bt=!0),y=f;default:f!==I&&Ot(e,n,u,f,s,I)}n=E,a=y,s=ae,q!=null?es(e,!!a,q,!1):!!s!=!!a&&(n!=null?es(e,!!a,n,!0):es(e,!!a,a?[]:"",!1));return;case"textarea":ae=q=null;for(E in a)if(u=a[E],a.hasOwnProperty(E)&&u!=null&&!s.hasOwnProperty(E))switch(E){case"value":break;case"children":break;default:Ot(e,n,E,null,s,u)}for(y in s)if(u=s[y],f=a[y],s.hasOwnProperty(y)&&(u!=null||f!=null))switch(y){case"value":u!==f&&(bt=!0),q=u;break;case"defaultValue":u!==f&&(bt=!0),ae=u;break;case"children":break;case"dangerouslySetInnerHTML":if(u!=null)throw Error(r(91));break;default:u!==f&&Ot(e,n,y,u,s,f)}Hp(e,q,ae);return;case"option":for(var Ge in a)if(q=a[Ge],a.hasOwnProperty(Ge)&&q!=null&&!s.hasOwnProperty(Ge))switch(Ge){case"selected":e.selected=!1;break;default:Ot(e,n,Ge,null,s,q)}for(I in s)if(q=s[I],ae=a[I],s.hasOwnProperty(I)&&q!==ae&&(q!=null||ae!=null))switch(I){case"selected":q!==ae&&(bt=!0),e.selected=q&&typeof q!="function"&&typeof q!="symbol";break;default:Ot(e,n,I,q,s,ae)}return;case"img":case"link":case"area":case"base":case"br":case"col":case"embed":case"hr":case"keygen":case"meta":case"param":case"source":case"track":case"wbr":case"menuitem":for(var Ze in a)q=a[Ze],a.hasOwnProperty(Ze)&&q!=null&&!s.hasOwnProperty(Ze)&&Ot(e,n,Ze,null,s,q);for(Q in s)if(q=s[Q],ae=a[Q],s.hasOwnProperty(Q)&&q!==ae&&(q!=null||ae!=null))switch(Q){case"children":case"dangerouslySetInnerHTML":if(q!=null)throw Error(r(137,n));break;default:Ot(e,n,Q,q,s,ae)}return;default:if(Qc(n)){for(var ut in a)q=a[ut],a.hasOwnProperty(ut)&&q!==void 0&&!s.hasOwnProperty(ut)&&Zh(e,n,ut,void 0,s,q);for(le in s)q=s[le],ae=a[le],!s.hasOwnProperty(le)||q===ae||q===void 0&&ae===void 0||Zh(e,n,le,q,s,ae);return}}for(var Z in a)q=a[Z],a.hasOwnProperty(Z)&&q!=null&&!s.hasOwnProperty(Z)&&Ot(e,n,Z,null,s,q);for(Ee in s)q=s[Ee],ae=a[Ee],!s.hasOwnProperty(Ee)||q===ae||q==null&&ae==null||Ot(e,n,Ee,q,s,ae)}function Zv(e){switch(e){case"css":case"script":case"font":case"img":case"image":case"input":case"link":return!0;default:return!1}}function QM(){if(typeof performance.getEntriesByType=="function"){for(var e=0,n=0,a=performance.getEntriesByType("resource"),s=0;s<a.length;s++){var u=a[s],f=u.transferSize,y=u.initiatorType,E=u.duration;if(f&&E&&Zv(y)){for(y=0,E=u.responseEnd,s+=1;s<a.length;s++){var I=a[s],Q=I.startTime;if(Q>E)break;var le=I.transferSize,Ee=I.initiatorType;le&&Zv(Ee)&&(I=I.responseEnd,y+=le*(I<E?1:(E-Q)/(I-Q)))}if(--s,n+=8*(f+y)/(u.duration/1e3),e++,10<e)break}}if(0<e)return n/e/1e6}return navigator.connection&&(e=navigator.connection.downlink,typeof e=="number")?e:5}var Qh=null,Kh=null;function nl(e){return e.nodeType===9?e:e.ownerDocument}function Qv(e){switch(e){case"http://www.w3.org/2000/svg":return 1;case"http://www.w3.org/1998/Math/MathML":return 2;default:return 0}}function Kv(e,n){if(e===0)switch(n){case"svg":return 1;case"math":return 2;default:return 0}return e===1&&n==="foreignObject"?0:e}function Jv(e,n,a,s){return a=nl(a).createElement(e),a[Dt]=s,a[qt]=n,wn(a,e,n),nn(a),a}function Jh(e,n){return e==="textarea"||e==="noscript"||typeof n.children=="string"||typeof n.children=="number"||typeof n.children=="bigint"||typeof n.dangerouslySetInnerHTML=="object"&&n.dangerouslySetInnerHTML!==null&&n.dangerouslySetInnerHTML.__html!=null}var $h=null;function KM(){var e=window.event;return e&&e.type==="popstate"?e===$h?!1:($h=e,!0):($h=null,!1)}var ed=typeof setTimeout=="function"?setTimeout:void 0,JM=typeof clearTimeout=="function"?clearTimeout:void 0,$v=typeof Promise=="function"?Promise:void 0,e0=typeof requestAnimationFrame=="function"?requestAnimationFrame:ed,$M=typeof queueMicrotask=="function"?queueMicrotask:typeof $v<"u"?function(e){return $v.resolve(null).then(e).catch(eE)}:ed;function eE(e){setTimeout(function(){throw e})}function Ja(e){return e==="head"}function t0(e,n){var a=n,s=0;do{var u=a.nextSibling;if(e.removeChild(a),u&&u.nodeType===8)if(a=u.data,a==="/$"||a==="/&"){if(s===0){e.removeChild(u),Bs(n);return}s--}else if(a==="$"||a==="$?"||a==="$~"||a==="$!"||a==="&")s++;else if(a==="html")ld(e.ownerDocument.documentElement);else if(a==="head"){a=e.ownerDocument.head,ld(a);for(var f=a.firstChild;f;){var y=f.nextSibling,E=f.nodeName;f[Da]||E==="SCRIPT"||E==="STYLE"||E==="LINK"&&f.rel.toLowerCase()==="stylesheet"||a.removeChild(f),f=y}}else a==="body"&&ld(e.ownerDocument.body);a=u}while(a);Bs(n)}function n0(e,n){var a=e;e=0;do{var s=a.nextSibling;if(a.nodeType===1?n?(a._stashedDisplay=a.style.display,a.style.display="none"):(a.style.display=a._stashedDisplay||"",a.getAttribute("style")===""&&a.removeAttribute("style")):a.nodeType===3&&(n?(a._stashedText=a.nodeValue,a.nodeValue=""):a.nodeValue=a._stashedText||""),s&&s.nodeType===8)if(a=s.data,a==="/$"){if(e===0)break;e--}else a!=="$"&&a!=="$?"&&a!=="$~"&&a!=="$!"||e++;a=s}while(a)}function i0(e,n,a){if(n=CSS.escape(n)!==n?"r-"+btoa(n).replace(/=/g,""):n,e.style.viewTransitionName=n,a!=null&&(e.style.viewTransitionClass=a),a=getComputedStyle(e),a.display==="inline"){if(n=e.getClientRects(),n.length===1)var s=1;else for(var u=s=0;u<n.length;u++){var f=n[u];0<f.width&&0<f.height&&s++}s===1&&(e=e.style,e.display=n.length===1?"inline-block":"block",e.marginTop="-"+a.paddingTop,e.marginBottom="-"+a.paddingBottom)}}function a0(e,n){e=e.style,n=n.style;var a=n!=null?n.hasOwnProperty("viewTransitionName")?n.viewTransitionName:n.hasOwnProperty("view-transition-name")?n["view-transition-name"]:null:null;e.viewTransitionName=a==null||typeof a=="boolean"?"":(""+a).trim(),a=n!=null?n.hasOwnProperty("viewTransitionClass")?n.viewTransitionClass:n.hasOwnProperty("view-transition-class")?n["view-transition-class"]:null:null,e.viewTransitionClass=a==null||typeof a=="boolean"?"":(""+a).trim(),e.display==="inline-block"&&(n==null?e.display=e.margin="":(a=n.display,e.display=a==null||typeof a=="boolean"?"":a,a=n.margin,a!=null?e.margin=a:(a=n.hasOwnProperty("marginTop")?n.marginTop:n["margin-top"],e.marginTop=a==null||typeof a=="boolean"?"":a,n=n.hasOwnProperty("marginBottom")?n.marginBottom:n["margin-bottom"],e.marginBottom=n==null||typeof n=="boolean"?"":n)))}function tE(e,n,a){return a=a.ownerDocument.defaultView,{rect:e,abs:n.position==="absolute"||n.position==="fixed",clip:n.clipPath!=="none"||n.overflow!=="visible"||n.filter!=="none"||n.mask!=="none"||n.mask!=="none"||n.borderRadius!=="0px",view:0<=e.bottom&&0<=e.right&&e.top<=a.innerHeight&&e.left<=a.innerWidth}}function td(e){var n=e.getBoundingClientRect(),a=getComputedStyle(e);return tE(n,a,e)}function nE(e){return e.documentElement.clientHeight}function iE(e){this.addEventListener("load",e),this.addEventListener("error",e)}function aE(e,n,a,s,u,f,y,E,I){var Q=n.nodeType===9?n:n.ownerDocument;try{var le=Q.startViewTransition({update:function(){var q=Q.defaultView,ae=q.navigation&&q.navigation.transition,Ge=Q.fonts.status;s();var Ze=[];if(Ge==="loaded"&&(nE(Q),Q.fonts.status==="loading"&&Ze.push(Q.fonts.ready)),Ge=Ze.length,e!==null)for(var ut=e.suspenseyImages,Z=0,G=0;G<ut.length;G++){var ne=ut[G];if(!ne.complete){var Me=ne.getBoundingClientRect();if(0<Me.bottom&&0<Me.right&&Me.top<q.innerHeight&&Me.left<q.innerWidth){if(Z+=T0(ne),Z>ku){Ze.length=Ge;break}ne=new Promise(iE.bind(ne)),Ze.push(ne)}}}if(0<Ze.length)return q=Promise.race([Promise.all(Ze),new Promise(function(We){return setTimeout(We,500)})]).then(u,u),(ae?Promise.allSettled([ae.finished,q]):q).then(f,f);if(u(),ae)return ae.finished.then(f,f);f()},types:a});Q.__reactViewTransition=le;var Ee=[];return le.ready.then(function(){for(var q=Q.documentElement.getAnimations({subtree:!0}),ae=0;ae<q.length;ae++){var Ge=q[ae],Ze=Ge.effect,ut=Ze.pseudoElement;if(ut!=null&&ut.startsWith("::view-transition")){Ee.push(Ge),Ge=Ze.getKeyframes();for(var Z=ut=void 0,G=!0,ne=0;ne<Ge.length;ne++){var Me=Ge[ne],We=Me.width;if(ut===void 0)ut=We;else if(ut!==We){G=!1;break}if(We=Me.height,Z===void 0)Z=We;else if(Z!==We){G=!1;break}delete Me.width,delete Me.height,Me.transform==="none"&&delete Me.transform}G&&ut!==void 0&&Z!==void 0&&(Ze.setKeyframes(Ge),G=getComputedStyle(Ze.target,Ze.pseudoElement),G.width!==ut||G.height!==Z)&&(G=Ge[0],G.width=ut,G.height=Z,G=Ge[Ge.length-1],G.width=ut,G.height=Z,Ze.setKeyframes(Ge))}}y()},function(q){Q.__reactViewTransition===le&&(Q.__reactViewTransition=null);try{if(typeof q=="object"&&q!==null)switch(q.name){case"InvalidStateError":(q.message==="View transition was skipped because document visibility state is hidden."||q.message==="Skipping view transition because document visibility state has become hidden."||q.message==="Skipping view transition because viewport size changed."||q.message==="Transition was aborted because of invalid state")&&(q=null)}q!==null&&I(q)}finally{s(),u(),y()}}),le.finished.finally(function(){for(var q=0;q<Ee.length;q++)Ee[q].cancel();Q.__reactViewTransition===le&&(Q.__reactViewTransition=null),E()}),le}catch{return s(),u(),y(),null}}function zr(e,n){this._scope=document.documentElement,this._selector="::view-transition-"+e+"("+n+")"}zr.prototype.animate=function(e,n){return n=typeof n=="number"?{duration:n}:C({},n),n.pseudoElement=this._selector,this._scope.animate(e,n)},zr.prototype.getAnimations=function(){for(var e=this._scope,n=this._selector,a=e.getAnimations({subtree:!0}),s=[],u=0;u<a.length;u++){var f=a[u].effect;f!==null&&f.target===e&&f.pseudoElement===n&&s.push(a[u])}return s},zr.prototype.getComputedStyle=function(){return getComputedStyle(this._scope,this._selector)};function r0(e){return{name:e,group:new zr("group",e),imagePair:new zr("image-pair",e),old:new zr("old",e),new:new zr("new",e)}}function ai(e){this._fragmentFiber=e,this._observers=this._eventListeners=null}ai.prototype.addEventListener=function(e,n,a){var s=null,u=null;if(!(a!=null&&typeof a!="boolean"&&(s=a.signal||null,s!==null&&s.aborted))){this._eventListeners===null&&(this._eventListeners=[]);var f=this._eventListeners;if(o0(f,e,n,a)===-1){var y=this,E=n;a!=null&&typeof a!="boolean"&&a.once===!0&&(E=function(I){y.removeEventListener(e,n,a),typeof n=="function"?n.call(this,I):n.handleEvent(I)}),s!==null&&(u=y.removeEventListener.bind(y,e,n,a),s.addEventListener("abort",u,{once:!0}),u=s.removeEventListener.bind(s,"abort",u)),s=Us(a),f.push({type:e,listener:n,optionsOrUseCapture:a,attachedListener:E,cleanup:u}),m(this._fragmentFiber.child,!1,rE,e,E,s)}this._eventListeners=f}};function rE(e,n,a,s){return S(e).addEventListener(n,a,s),!1}ai.prototype.removeEventListener=function(e,n,a){var s=this._eventListeners;if(s!==null&&(n=o0(s,e,n,a),n!==-1)){var u=s[n];a=u.attachedListener;var f=u.cleanup;u=Us(u.optionsOrUseCapture),m(this._fragmentFiber.child,!1,sE,e,a,u),s.splice(n,1),f!==null&&f()}};function sE(e,n,a,s){return S(e).removeEventListener(n,a,s),!1}function Us(e){return e!=null&&typeof e!="boolean"&&(e.once===!0||e.signal instanceof AbortSignal)?{capture:e.capture,passive:e.passive}:e}function s0(e){return e==null?"c=0":typeof e=="boolean"?"c="+(e?"1":"0"):"c="+(e.capture?"1":"0")}function o0(e,n,a,s){if(e.length===0)return-1;s=s0(s);for(var u=0;u<e.length;u++){var f=e[u];if(f.type===n&&f.listener===a&&s0(f.optionsOrUseCapture)===s)return u}return-1}ai.prototype.dispatchEvent=function(e){var n=_(this._fragmentFiber);if(n===null)return!0;n=S(n);var a=this._eventListeners;if(a!==null&&0<a.length||!e.bubbles){var s=n.nodeType===9?n.createComment(""):document.createTextNode("");if(a)for(var u=0;u<a.length;u++){var f=a[u];s.addEventListener(f.type,f.attachedListener,Us(f.optionsOrUseCapture))}if(n.appendChild(s),e=s.dispatchEvent(e),a)for(u=0;u<a.length;u++)f=a[u],s.removeEventListener(f.type,f.attachedListener,Us(f.optionsOrUseCapture));return n.removeChild(s),e}return n.dispatchEvent(e)},ai.prototype.focus=function(e){m(this._fragmentFiber.child,!0,l0,e,void 0,void 0)};function l0(e,n){return e.tag===6?!1:(e=S(e),_E(e,n))}ai.prototype.focusLast=function(e){var n=[];m(this._fragmentFiber.child,!0,nd,n,void 0,void 0);for(var a=n.length-1;0<=a&&!l0(n[a],e);a--);};function nd(e,n){return n.push(e),!1}ai.prototype.blur=function(){var e=_(this._fragmentFiber);e!==null&&(e=S(e),e=nl(e).activeElement,e!==null&&m(this._fragmentFiber.child,!1,oE,e,void 0,void 0))};function oE(e,n){return e.tag===6?!1:(e=S(e),e===n||e.contains(n)?(n.blur(),!0):!1)}ai.prototype.observeUsing=function(e){this._observers===null&&(this._observers=new Set),this._observers.add(e),m(this._fragmentFiber.child,!1,lE,e,void 0,void 0)};function lE(e,n){return e.tag===6||(e=S(e),n.observe(e)),!1}ai.prototype.unobserveUsing=function(e){var n=this._observers;if(n!==null&&n.has(e)){n.delete(e),m(this._fragmentFiber.child,!1,uE,e,void 0,void 0);for(var a=n=0;a<Ri.length;a++){var s=Ri[a];s.fragmentInstance===this&&s.observer===e?e.unobserve(s.instance):Ri[n++]=s}Ri.length=n}};function uE(e,n){return e.tag===6||(e=S(e),n.unobserve(e)),!1}var Ri=[],id=!1;function cE(e,n,a){Ri.push({fragmentInstance:e,observer:n,instance:a}),id||(id=!0,yE(function(){id=!1;var s=Ri;Ri=[];for(var u=0;u<s.length;u++){var f=s[u];f.observer.unobserve(f.instance)}}))}ai.prototype.getClientRects=function(){var e=[];return m(this._fragmentFiber.child,!1,fE,e,void 0,void 0),e};function fE(e,n){if(e.tag===6){e=e.stateNode;var a=e.ownerDocument.createRange();a.selectNodeContents(e),n.push.apply(n,a.getClientRects())}else e=S(e),n.push.apply(n,e.getClientRects());return!1}ai.prototype.getRootNode=function(e){var n=_(this._fragmentFiber);return n===null?this:S(n).getRootNode(e)},ai.prototype.compareDocumentPosition=function(e){var n=_(this._fragmentFiber);if(n===null)return Node.DOCUMENT_POSITION_DISCONNECTED;var a=[];m(this._fragmentFiber.child,!1,nd,a,void 0,void 0);var s=S(n);if(a.length===0){if(a=s,M(this._fragmentFiber)){e:{for(n=this._fragmentFiber.return;n!==null;){if(n.tag===4){n=n.stateNode.containerInfo;break e}if(n.tag===3||n.tag===5||n.tag===27)break;n=n.return}n=null}n!=null&&(a=n)}n=this._fragmentFiber;var u=s=a.compareDocumentPosition(e);return a===e?u=Node.DOCUMENT_POSITION_CONTAINS:s&Node.DOCUMENT_POSITION_CONTAINED_BY&&(a=b(n)[1],a===null?u=Node.DOCUMENT_POSITION_PRECEDING:(e=S(a).compareDocumentPosition(e),u=e===0||e&Node.DOCUMENT_POSITION_FOLLOWING?Node.DOCUMENT_POSITION_FOLLOWING:Node.DOCUMENT_POSITION_PRECEDING)),u|=Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC}n=S(a[0]),u=S(a[a.length-1]);var f=M(this._fragmentFiber)?n.parentElement:s;if(f==null)return Node.DOCUMENT_POSITION_DISCONNECTED;s=f.compareDocumentPosition(n)&Node.DOCUMENT_POSITION_CONTAINED_BY,f=f.compareDocumentPosition(u)&Node.DOCUMENT_POSITION_CONTAINED_BY;var y=n.compareDocumentPosition(e),E=u.compareDocumentPosition(e),I=y&Node.DOCUMENT_POSITION_CONTAINED_BY||E&Node.DOCUMENT_POSITION_CONTAINED_BY;return E=s&&f&&y&Node.DOCUMENT_POSITION_FOLLOWING&&E&Node.DOCUMENT_POSITION_PRECEDING,n=s&&n===e||f&&u===e||I||E?Node.DOCUMENT_POSITION_CONTAINED_BY:!s&&n===e||!f&&u===e?Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC:y,n&Node.DOCUMENT_POSITION_DISCONNECTED||n&Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC||hE(n,this._fragmentFiber,a[0],a[a.length-1],e)?n:Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC};function hE(e,n,a,s,u){var f=Jt(u);if(e&Node.DOCUMENT_POSITION_CONTAINED_BY){if(a=!!f)e:{for(;f!==null;){if(f.tag===7&&(f===n||f.alternate===n)){a=!0;break e}f=f.return}a=!1}return a}if(e&Node.DOCUMENT_POSITION_CONTAINS){if(f===null)return f=u.ownerDocument,u===f||u===f.documentElement||u===f.body;e:{for(f=n,n=_(n);f!==null;){if(!(f.tag!==5&&f.tag!==3&&f.tag!==27||f!==n&&f.alternate!==n)){f=!0;break e}f=f.return}f=!1}return f}return e&Node.DOCUMENT_POSITION_PRECEDING?((n=!!f)&&!(n=f===a)&&(n=H(a,f,B),n===null?n=!1:(m(n,!0,D,f,a),f=x,x=null,n=f!==null)),n):e&Node.DOCUMENT_POSITION_FOLLOWING?((n=!!f)&&!(n=f===s)&&(n=H(s,f,B),n===null?n=!1:(m(n,!0,O,f,s),f=x,z=x=null,n=f!==null)),n):!1}function u0(e,n){var a=e.ownerDocument.createRange();a.selectNodeContents(e),e=a.getBoundingClientRect(),window.scrollTo(window.scrollX+e.left,n?window.scrollY+e.top:window.scrollY+e.bottom-window.innerHeight)}ai.prototype.scrollIntoView=function(e){if(typeof e=="object")throw Error(r(566));var n=[];m(this._fragmentFiber.child,!1,nd,n,void 0,void 0);var a=e!==!1;if(n.length===0){var s=b(this._fragmentFiber);if(s=a?s[1]||s[0]||_(this._fragmentFiber):s[0]||s[1],s===null)return;if(s.tag===6){e=S(s),u0(e,a);return}if(s=S(s),s.nodeType!==9){if(s.nodeType===11){a="host"in s?s.host:null,a!==null&&a.scrollIntoView(e);return}s.scrollIntoView(e)}}for(s=a?n.length-1:0;s!==(a?-1:n.length);){var u=n[s];u.tag===6?(u=S(u),u0(u,a)):S(u).scrollIntoView(e),s+=a?-1:1}};function dE(e,n){return e=S(e),c0(e,n),!1}function c0(e,n){e.reactFragments==null&&(e.reactFragments=new Set),e.reactFragments.add(n)}function f0(e,n){var a=n._eventListeners;if(a!==null)for(var s=0;s<a.length;s++){var u=a[s];e.addEventListener(u.type,u.attachedListener,Us(u.optionsOrUseCapture))}e.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){for(var y=0,E=0;E<Ri.length;E++){var I=Ri[E];(I.fragmentInstance!==n||I.observer!==f||I.instance!==e)&&(Ri[y++]=I)}Ri.length=y,f.observe(e)}),c0(e,n))}function pE(e,n){var a=n._eventListeners;if(a!==null)for(var s=0;s<a.length;s++){var u=a[s];e.removeEventListener(u.type,u.attachedListener,Us(u.optionsOrUseCapture))}e.nodeType!==3&&(a=n._observers,a!==null&&a.forEach(function(f){typeof f.rootMargin=="string"?cE(n,f,e):f.unobserve(e)}),e.reactFragments!=null&&e.reactFragments.delete(n))}function ad(e){var n=e.firstChild;for(n&&n.nodeType===10&&(n=n.nextSibling);n;){var a=n;switch(n=n.nextSibling,a.nodeName){case"HTML":case"HEAD":case"BODY":ad(a),La(a);continue;case"SCRIPT":case"STYLE":continue;case"LINK":if(a.rel.toLowerCase()==="stylesheet")continue}e.removeChild(a)}}function mE(e,n,a,s){for(;e.nodeType===1;){var u=a;if(e.nodeName.toLowerCase()!==n.toLowerCase()){if(!s&&(e.nodeName!=="INPUT"||e.type!=="hidden"))break}else if(s){if(!e[Da])switch(n){case"meta":if(!e.hasAttribute("itemprop"))break;return e;case"link":if(f=e.getAttribute("rel"),f==="stylesheet"&&e.hasAttribute("data-precedence"))break;if(f!==u.rel||e.getAttribute("href")!==(u.href==null||u.href===""?null:u.href)||e.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin)||e.getAttribute("title")!==(u.title==null?null:u.title))break;return e;case"style":if(e.hasAttribute("data-precedence"))break;return e;case"script":if(f=e.getAttribute("src"),(f!==(u.src==null?null:u.src)||e.getAttribute("type")!==(u.type==null?null:u.type)||e.getAttribute("crossorigin")!==(u.crossOrigin==null?null:u.crossOrigin))&&f&&e.hasAttribute("async")&&!e.hasAttribute("itemprop"))break;return e;default:return e}}else if(n==="input"&&e.type==="hidden"){var f=u.name==null?null:""+u.name;if(u.type==="hidden"&&e.getAttribute("name")===f)return e}else return e;if(e=mi(e.nextSibling),e===null)break}return null}function gE(e,n,a){if(n==="")return null;for(;e.nodeType!==3;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!a||(e=mi(e.nextSibling),e===null))return null;return e}function h0(e,n){for(;e.nodeType!==8;)if((e.nodeType!==1||e.nodeName!=="INPUT"||e.type!=="hidden")&&!n||(e=mi(e.nextSibling),e===null))return null;return e}function rd(e){return e.data==="$?"||e.data==="$~"}function sd(e){return e.data==="$!"||e.data==="$?"&&e.ownerDocument.readyState!=="loading"}function vE(e,n){var a=e.ownerDocument;if(e.data==="$~")e._reactRetry=n;else if(e.data!=="$?"||a.readyState!=="loading")n();else{var s=function(){n(),a.removeEventListener("DOMContentLoaded",s)};a.addEventListener("DOMContentLoaded",s),e._reactRetry=s}}function mi(e){for(;e!=null;e=e.nextSibling){var n=e.nodeType;if(n===1||n===3)break;if(n===8){if(n=e.data,n==="$"||n==="$!"||n==="$?"||n==="$~"||n==="&"||n==="F!"||n==="F")break;if(n==="/$"||n==="/&")return null}}return e}var od=null;function d0(e){e=e.nextSibling;for(var n=0;e;){if(e.nodeType===8){var a=e.data;if(a==="/$"||a==="/&"){if(n===0)return mi(e.nextSibling);n--}else a!=="$"&&a!=="$!"&&a!=="$?"&&a!=="$~"&&a!=="&"||n++}e=e.nextSibling}return null}function p0(e){e=e.previousSibling;for(var n=0;e;){if(e.nodeType===8){var a=e.data;if(a==="$"||a==="$!"||a==="$?"||a==="$~"||a==="&"){if(n===0)return e;n--}else a!=="/$"&&a!=="/&"||n++}e=e.previousSibling}return null}function _E(e,n){function a(){s=!0}if(e.ownerDocument.activeElement===e)return!0;var s=!1;try{e.ownerDocument.addEventListener("focus",a,!0),(e.focus||HTMLElement.prototype.focus).call(e,n)}finally{e.ownerDocument.removeEventListener("focus",a,!0)}return s}function yE(e){e0(function(){e0(function(n){return e(n)})})}function m0(e,n,a){switch(n=nl(a),e){case"html":if(e=n.documentElement,!e)throw Error(r(452));return e;case"head":if(e=n.head,!e)throw Error(r(453));return e;case"body":if(e=n.body,!e)throw Error(r(454));return e;default:throw Error(r(451))}}function g0(e,n,a){for(var s in a){var u=a[s];a.hasOwnProperty(s)&&u!=null&&Ot(e,n,s,null,YM,u)}a.dangerouslySetInnerHTML!=null&&(e.textContent=""),e.onclick===Ii&&(e.onclick=null),La(e)}function ld(e){for(var n=e.attributes;n.length;)e.removeAttributeNode(n[0]);La(e)}var gi=new Map,v0=new Set;function il(e){if(typeof e.getRootNode=="function"){var n=e.getRootNode();if(n.nodeType===9||n.nodeType===11)return n}return e.nodeType===9?e:e.ownerDocument}var pa=j.d;j.d={f:xE,r:SE,D:ME,C:EE,L:bE,m:TE,X:wE,S:AE,M:RE};function xE(){var e=pa.f(),n=Pu();return e||n}function SE(e){var n=kn(e);n!==null&&n.tag===5&&n.type==="form"?yg(n):pa.r(e)}var Ns=typeof document>"u"?null:document;function _0(e,n,a){var s=Ns;if(s&&typeof n=="string"&&n){var u=li(n);u='link[rel="'+e+'"][href="'+u+'"]',typeof a=="string"&&(u+='[crossorigin="'+a+'"]'),v0.has(u)||(v0.add(u),e={rel:e,crossOrigin:a,href:n},s.querySelector(u)===null&&(n=s.createElement("link"),wn(n,"link",e),nn(n),s.head.appendChild(n)))}}function ME(e){pa.D(e),_0("dns-prefetch",e,null)}function EE(e,n){pa.C(e,n),_0("preconnect",e,n)}function bE(e,n,a){pa.L(e,n,a);var s=Ns;if(s&&e&&n){var u='link[rel="preload"][as="'+li(n)+'"]';n==="image"&&a&&a.imageSrcSet?(u+='[imagesrcset="'+li(a.imageSrcSet)+'"]',typeof a.imageSizes=="string"&&(u+='[imagesizes="'+li(a.imageSizes)+'"]')):u+='[href="'+li(e)+'"]';var f=u;switch(n){case"style":f=Os(e);break;case"script":f=Ps(e)}if(!(gi.has(f)||(e=C({rel:"preload",href:n==="image"&&a&&a.imageSrcSet?void 0:e,as:n},a),gi.set(f,e),s.querySelector(u)!==null||n==="style"&&s.querySelector(al(f))||n==="script"&&s.querySelector(rl(f))))){var y=s.createElement("link");wn(y,"link",e),n==="style"&&(y[zi]=!0,y.onload=y.onerror=function(){Ul(y)}),nn(y),s.head.appendChild(y)}}}function TE(e,n){pa.m(e,n);var a=Ns;if(a&&e){var s=n&&typeof n.as=="string"?n.as:"script",u='link[rel="modulepreload"][as="'+li(s)+'"][href="'+li(e)+'"]',f=u;switch(s){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":f=Ps(e)}if(!gi.has(f)&&(e=C({rel:"modulepreload",href:e},n),gi.set(f,e),a.querySelector(u)===null)){switch(s){case"audioworklet":case"paintworklet":case"serviceworker":case"sharedworker":case"worker":case"script":if(a.querySelector(rl(f)))return}s=a.createElement("link"),wn(s,"link",e),nn(s),a.head.appendChild(s)}}}function AE(e,n,a){pa.S(e,n,a);var s=Ns;if(s&&e){var u=un(s).hoistableStyles,f=Os(e);n=n||"default";var y=u.get(f);if(!y){var E={loading:0,preload:null};if(y=s.querySelector(al(f)))E.loading=5;else{e=C({rel:"stylesheet",href:e,"data-precedence":n},a),(a=gi.get(f))&&ud(e,a);var I=y=s.createElement("link");nn(I),wn(I,"link",e),I._p=new Promise(function(Q,le){I.onload=Q,I.onerror=le}),I.addEventListener("load",function(){E.loading|=1}),I.addEventListener("error",function(){E.loading|=2}),E.loading|=4,Vu(y,n,s)}y={type:"stylesheet",instance:y,count:1,state:E},u.set(f,y)}}}function wE(e,n){pa.X(e,n);var a=Ns;if(a&&e){var s=un(a).hoistableScripts,u=Ps(e),f=s.get(u);f||(f=a.querySelector(rl(u)),f||(e=C({src:e,async:!0},n),(n=gi.get(u))&&cd(e,n),f=a.createElement("script"),nn(f),wn(f,"link",e),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},s.set(u,f))}}function RE(e,n){pa.M(e,n);var a=Ns;if(a&&e){var s=un(a).hoistableScripts,u=Ps(e),f=s.get(u);f||(f=a.querySelector(rl(u)),f||(e=C({src:e,async:!0,type:"module"},n),(n=gi.get(u))&&cd(e,n),f=a.createElement("script"),nn(f),wn(f,"link",e),a.head.appendChild(f)),f={type:"script",instance:f,count:1,state:null},s.set(u,f))}}function y0(e,n,a,s){var u=(u=Pt.current)?il(u):null;if(!u)throw Error(r(446));switch(e){case"meta":case"title":return null;case"style":return typeof a.precedence=="string"&&typeof a.href=="string"?(a=Os(a.href),n=un(u).hoistableStyles,s=n.get(a),s||(s={type:"style",instance:null,count:0,state:null},n.set(a,s)),s):{type:"void",instance:null,count:0,state:null};case"link":if(a.rel==="stylesheet"&&typeof a.href=="string"&&typeof a.precedence=="string"){e=Os(a.href);var f=un(u).hoistableStyles,y=f.get(e);if(y||(u=u.ownerDocument||u,y={type:"stylesheet",instance:null,count:0,state:{loading:0,preload:null}},f.set(e,y),(f=u.querySelector(al(e)))?f._p||(y.instance=f,y.state.loading=5):(f=gi.get(e),f||(f={rel:"preload",as:"style",href:a.href,crossOrigin:a.crossOrigin,integrity:a.integrity,media:a.media,hrefLang:a.hrefLang,referrerPolicy:a.referrerPolicy},gi.set(e,f)),CE(u,e,f,y.state))),n&&s===null)throw Error(r(528,""));return y}if(n&&s!==null)throw Error(r(529,""));return null;case"script":return n=a.async,a=a.src,typeof a=="string"&&n&&typeof n!="function"&&typeof n!="symbol"?(a=Ps(a),n=un(u).hoistableScripts,s=n.get(a),s||(s={type:"script",instance:null,count:0,state:null},n.set(a,s)),s):{type:"void",instance:null,count:0,state:null};default:throw Error(r(444,e))}}function Os(e){return'href="'+li(e)+'"'}function al(e){return'link[rel="stylesheet"]['+e+"]"}function x0(e){return C({},e,{"data-precedence":e.precedence,precedence:null})}function CE(e,n,a,s){if(n=e.querySelector('link[rel="preload"][as="style"]['+n+"]")){if(n[zi]!==!0){s.loading=1;return}}else n=e.createElement("link"),n[zi]=!0,n.onload=n.onerror=Ul.bind(null,n),wn(n,"link",a),nn(n),e.head.appendChild(n);s.preload=n,n.addEventListener("load",function(){return s.loading|=1}),n.addEventListener("error",function(){return s.loading|=2})}function Ps(e){return'[src="'+li(e)+'"]'}function rl(e){return"script[async]"+e}function S0(e,n,a){if(n.count++,n.instance===null)switch(n.type){case"style":var s=e.querySelector('style[data-href~="'+li(a.href)+'"]');if(s)return n.instance=s,nn(s),s;var u=C({},a,{"data-href":a.href,"data-precedence":a.precedence,href:null,precedence:null});return s=(e.ownerDocument||e).createElement("style"),nn(s),wn(s,"style",u),Vu(s,a.precedence,e),n.instance=s;case"stylesheet":u=Os(a.href);var f=e.querySelector(al(u));if(f)return n.state.loading|=4,n.instance=f,nn(f),f;s=x0(a),(u=gi.get(u))&&ud(s,u),f=(e.ownerDocument||e).createElement("link"),nn(f);var y=f;return y._p=new Promise(function(E,I){y.onload=E,y.onerror=I}),wn(f,"link",s),n.state.loading|=4,Vu(f,a.precedence,e),n.instance=f;case"script":return f=Ps(a.src),(u=e.querySelector(rl(f)))?(n.instance=u,nn(u),u):(s=a,(u=gi.get(f))&&(s=C({},a),cd(s,u)),e=e.ownerDocument||e,u=e.createElement("script"),nn(u),wn(u,"link",s),e.head.appendChild(u),n.instance=u);case"void":return null;default:throw Error(r(443,n.type))}else n.type==="stylesheet"&&(n.state.loading&4)===0&&(s=n.instance,n.state.loading|=4,Vu(s,a.precedence,e));return n.instance}function Vu(e,n,a){for(var s=a.querySelectorAll('link[rel="stylesheet"][data-precedence],style[data-precedence]'),u=s.length?s[s.length-1]:null,f=u,y=0;y<s.length;y++){var E=s[y];if(E.dataset.precedence===n)f=E;else if(f!==u)break}f?f.parentNode.insertBefore(e,f.nextSibling):(n=a.nodeType===9?a.head:a,n.insertBefore(e,n.firstChild))}function ud(e,n){e.crossOrigin==null&&(e.crossOrigin=n.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=n.referrerPolicy),e.title==null&&(e.title=n.title)}function cd(e,n){e.crossOrigin==null&&(e.crossOrigin=n.crossOrigin),e.referrerPolicy==null&&(e.referrerPolicy=n.referrerPolicy),e.integrity==null&&(e.integrity=n.integrity)}var ju=null;function M0(e,n,a){if(ju===null){var s=new Map,u=ju=new Map;u.set(a,s)}else u=ju,s=u.get(a),s||(s=new Map,u.set(a,s));if(s.has(e))return s;for(s.set(e,null),a=a.getElementsByTagName(e),u=0;u<a.length;u++){var f=a[u];if(!(f[Da]||f[Dt]||e==="link"&&f.getAttribute("rel")==="stylesheet")&&f.namespaceURI!=="http://www.w3.org/2000/svg"){var y=f.getAttribute(n)||"";y=e+y;var E=s.get(y);E?E.push(f):s.set(y,[f])}}return s}function fd(e,n,a){e=e.ownerDocument||e,e.head.insertBefore(a,n==="title"?e.querySelector("head > title"):null)}function DE(e,n,a){if(a===1||n.itemProp!=null)return!1;switch(e){case"meta":case"title":return!0;case"style":if(typeof n.precedence!="string"||typeof n.href!="string"||n.href==="")break;return!0;case"link":if(typeof n.rel!="string"||typeof n.href!="string"||n.href===""||n.onLoad||n.onError)break;switch(n.rel){case"stylesheet":return e=n.disabled,typeof n.precedence=="string"&&e==null;default:return!0}case"script":if(n.async&&typeof n.async!="function"&&typeof n.async!="symbol"&&!n.onLoad&&!n.onError&&n.src&&typeof n.src=="string")return!0}return!1}function E0(e,n){return e==="img"&&n.src!=null&&n.src!==""&&n.onLoad==null&&n.loading!=="lazy"}function b0(e){return!(e.type==="stylesheet"&&(e.state.loading&3)===0)}function T0(e){return(e.width||100)*(e.height||100)*(typeof devicePixelRatio=="number"?devicePixelRatio:1)*.25}function A0(e,n){typeof n.decode=="function"&&(e.imgCount++,n.complete||(e.imgBytes+=T0(n),e.suspenseyImages.push(n)),e=NE.bind(e),n.decode().then(e,e))}function LE(e,n,a,s){if(a.type==="stylesheet"&&(typeof s.media!="string"||matchMedia(s.media).matches!==!1)&&(a.state.loading&4)===0){if(a.instance===null){var u=Os(s.href),f=n.querySelector(al(u));if(f){n=f._p,n!==null&&typeof n=="object"&&typeof n.then=="function"&&(e.count++,e=sl.bind(e),n.then(e,e)),a.state.loading|=4,a.instance=f,nn(f);return}f=n.ownerDocument||n,s=x0(s),(u=gi.get(u))&&ud(s,u),f=f.createElement("link"),nn(f);var y=f;y._p=new Promise(function(E,I){y.onload=E,y.onerror=I}),wn(f,"link",s),a.instance=f}e.stylesheets===null&&(e.stylesheets=new Map),e.stylesheets.set(a,n),(n=a.state.preload)&&(a.state.loading&3)===0&&(e.count++,a=sl.bind(e),n.addEventListener("load",a),n.addEventListener("error",a))}}var ku=0;function UE(e,n){return e.stylesheets&&e.count===0&&Wu(e,e.stylesheets),0<e.count||0<e.imgCount?function(a){var s=setTimeout(function(){if(e.stylesheets&&Wu(e,e.stylesheets),e.unsuspend){var f=e.unsuspend;e.unsuspend=null,f()}},6e4+n);0<e.imgBytes&&ku===0&&(ku=62500*QM());var u=setTimeout(function(){if(e.waitingForImages=!1,e.count===0&&(e.stylesheets&&Wu(e,e.stylesheets),e.unsuspend)){var f=e.unsuspend;e.unsuspend=null,f()}},(e.imgBytes>ku?50:800)+n);return e.unsuspend=a,function(){e.unsuspend=null,clearTimeout(s),clearTimeout(u)}}:null}function w0(e){if(e.count===0&&(e.imgCount===0||!e.waitingForImages)){if(e.stylesheets)Wu(e,e.stylesheets);else if(e.unsuspend){var n=e.unsuspend;e.unsuspend=null,n()}}}function sl(){this.count--,w0(this)}function NE(){this.imgCount--,w0(this)}var Xu=null;function Wu(e,n){e.stylesheets=null,e.unsuspend!==null&&(e.count++,Xu=new Map,n.forEach(OE,e),Xu=null,sl.call(e))}function OE(e,n){if(!(n.state.loading&4)){var a=Xu.get(e);if(a)var s=a.get(null);else{a=new Map,Xu.set(e,a);for(var u=e.querySelectorAll("link[data-precedence],style[data-precedence]"),f=0;f<u.length;f++){var y=u[f];(y.nodeName==="LINK"||y.getAttribute("media")!=="not all")&&(a.set(y.dataset.precedence,y),s=y)}s&&a.set(null,s)}u=n.instance,y=u.getAttribute("data-precedence"),f=a.get(y)||s,f===s&&a.set(null,u),a.set(y,u),this.count++,s=sl.bind(this),u.addEventListener("load",s),u.addEventListener("error",s),f?f.parentNode.insertBefore(u,f.nextSibling):(e=e.nodeType===9?e.head:e,e.insertBefore(u,e.firstChild)),n.state.loading|=4}}var zs={$$typeof:$,Provider:null,Consumer:null,_currentValue:Re,_currentValue2:Re,_threadCount:0};function PE(e,n,a,s,u,f,y,E,I){this.tag=1,this.containerInfo=e,this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.next=this.pendingContext=this.context=this.cancelPendingCommit=null,this.callbackPriority=0,this.expirationTimes=ce(-1),this.entangledLanes=this.shellSuspendCounter=this.errorRecoveryDisabledLanes=this.expiredLanes=this.warmLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=ce(0),this.hiddenUpdates=ce(null),this.identifierPrefix=s,this.onUncaughtError=u,this.onCaughtError=f,this.onRecoverableError=y,this.pooledCache=null,this.pooledCacheLanes=0,this.formState=I,this.transitionTypes=null,this.incompleteTransitions=new Map}function R0(e,n,a,s,u,f,y,E,I,Q,le,Ee){return e=new PE(e,n,a,y,I,Q,le,Ee,E),n=1,f===!0&&(n|=24),f=Xn(3,null,null,n),e.current=f,f.stateNode=e,n=Af(),n.refCount++,e.pooledCache=n,n.refCount++,f.memoizedState={element:s,isDehydrated:a,cache:n},Df(f),e}function C0(e){return e?(e=ls,e):ls}function D0(e,n,a,s,u,f){u=C0(u),s.context===null?s.context=u:s.pendingContext=u,s=Ha(n),s.payload={element:a},f=f===void 0?null:f,f!==null&&(s.callback=f),a=Ga(e,s,n),a!==null&&(Zn(a,e,n),Io(a,e,n))}function L0(e,n){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var a=e.retryLane;e.retryLane=a!==0&&a<n?a:n}}function hd(e,n){L0(e,n),(e=e.alternate)&&L0(e,n)}function U0(e){if(e.tag===13||e.tag===31){var n=yr(e,67108864);n!==null&&Zn(n,e,67108864),hd(e,67108864)}}function N0(e){if(e.tag===13||e.tag===31){var n=ii();n=ct(n);var a=yr(e,n);a!==null&&Zn(a,e,n),hd(e,n)}}var Is=!0;function zE(e,n,a,s){var u=Ae.T;Ae.T=null;var f=j.p;try{j.p=2,dd(e,n,a,s)}finally{j.p=f,Ae.T=u}}function IE(e,n,a,s){var u=Ae.T;Ae.T=null;var f=j.p;try{j.p=8,dd(e,n,a,s)}finally{j.p=f,Ae.T=u}}function dd(e,n,a,s){if(Is){var u=pd(s);if(u===null)Yh(e,n,s,qu,a),P0(e,s);else if(FE(u,e,n,a,s))s.stopPropagation();else if(P0(e,s),n&4&&-1<BE.indexOf(e)){for(;u!==null;){var f=kn(u);if(f!==null)switch(f.tag){case 3:if(f=f.stateNode,f.current.memoizedState.isDehydrated){var y=$i(f.pendingLanes);if(y!==0){var E=f;for(E.pendingLanes|=2,E.entangledLanes|=2;y;){var I=1<<31-Dn(y);E.entanglements[1]|=I,y&=~I}qi(f),(Ct&6)===0&&(Uu=V()+500,$o(0))}}break;case 31:case 13:E=yr(f,2),E!==null&&Zn(E,f,2),Pu(),hd(f,2)}if(f=pd(s),f===null&&Yh(e,n,s,qu,a),f===u)break;u=f}u!==null&&s.stopPropagation()}else Yh(e,n,s,null,a)}}function pd(e){return e=Jc(e),md(e)}var qu=null;function md(e){if(qu=null,e=Jt(e),e!==null){var n=c(e);if(n===null)e=null;else{var a=n.tag;if(a===13){if(e=d(n),e!==null)return e;e=null}else if(a===31){if(e=h(n),e!==null)return e;e=null}else if(a===3){if(n.stateNode.current.memoizedState.isDehydrated)return n.tag===3?n.stateNode.containerInfo:null;e=null}else n!==e&&(e=null)}}return qu=e,null}function O0(e){switch(e){case"beforetoggle":case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"seeked":case"submit":case"toggle":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"fullscreenerror":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 2;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"resize":case"scroll":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 8;case"message":switch(ke()){case ge:return 2;case Le:return 8;case Ie:case dt:return 32;case Et:return 268435456;default:return 32}default:return 32}}var gd=!1,$a=null,er=null,tr=null,ol=new Map,ll=new Map,nr=[],BE="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(" ");function P0(e,n){switch(e){case"focusin":case"focusout":$a=null;break;case"dragenter":case"dragleave":er=null;break;case"mouseover":case"mouseout":tr=null;break;case"pointerover":case"pointerout":ol.delete(n.pointerId);break;case"gotpointercapture":case"lostpointercapture":ll.delete(n.pointerId)}}function ul(e,n,a,s,u,f){return e===null||e.nativeEvent!==f?(e={blockedOn:n,domEventName:a,eventSystemFlags:s,nativeEvent:f,targetContainers:[u]},n!==null&&(n=kn(n),n!==null&&U0(n)),e):(e.eventSystemFlags|=s,n=e.targetContainers,u!==null&&n.indexOf(u)===-1&&n.push(u),e)}function FE(e,n,a,s,u){switch(n){case"focusin":return $a=ul($a,e,n,a,s,u),!0;case"dragenter":return er=ul(er,e,n,a,s,u),!0;case"mouseover":return tr=ul(tr,e,n,a,s,u),!0;case"pointerover":var f=u.pointerId;return ol.set(f,ul(ol.get(f)||null,e,n,a,s,u)),!0;case"gotpointercapture":return f=u.pointerId,ll.set(f,ul(ll.get(f)||null,e,n,a,s,u)),!0}return!1}function z0(e){var n=Jt(e.target);if(n!==null){var a=c(n);if(a!==null){if(n=a.tag,n===13){if(n=d(a),n!==null){e.blockedOn=n,kt(e.priority,function(){N0(a)});return}}else if(n===31){if(n=h(a),n!==null){e.blockedOn=n,kt(e.priority,function(){N0(a)});return}}else if(n===3&&a.stateNode.current.memoizedState.isDehydrated){e.blockedOn=a.tag===3?a.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Yu(e){if(e.blockedOn!==null)return!1;for(var n=e.targetContainers;0<n.length;){var a=pd(e.nativeEvent);if(a===null){a=e.nativeEvent;var s=new a.constructor(a.type,a);Kc=s,a.target.dispatchEvent(s),Kc=null}else return n=kn(a),n!==null&&U0(n),e.blockedOn=a,!1;n.shift()}return!0}function I0(e,n,a){Yu(e)&&a.delete(n)}function HE(){gd=!1,$a!==null&&Yu($a)&&($a=null),er!==null&&Yu(er)&&(er=null),tr!==null&&Yu(tr)&&(tr=null),ol.forEach(I0),ll.forEach(I0)}function Zu(e,n){e.blockedOn===n&&(e.blockedOn=null,gd||(gd=!0,o.unstable_scheduleCallback(o.unstable_NormalPriority,HE)))}var Qu=null;function B0(e){Qu!==e&&(Qu=e,o.unstable_scheduleCallback(o.unstable_NormalPriority,function(){Qu===e&&(Qu=null);for(var n=0;n<e.length;n+=3){var a=e[n],s=e[n+1],u=e[n+2];if(typeof s!="function"){if(md(s||a)===null)continue;break}var f=kn(a);f!==null&&(e.splice(n,3),n-=3,Kf(f,{pending:!0,data:u,method:a.method,action:s},s,u))}}))}function Bs(e){function n(I){return Zu(I,e)}$a!==null&&Zu($a,e),er!==null&&Zu(er,e),tr!==null&&Zu(tr,e),ol.forEach(n),ll.forEach(n);for(var a=0;a<nr.length;a++){var s=nr[a];s.blockedOn===e&&(s.blockedOn=null)}for(;0<nr.length&&(a=nr[0],a.blockedOn===null);)z0(a),a.blockedOn===null&&nr.shift();if(a=(e.ownerDocument||e).$$reactFormReplay,a!=null)for(s=0;s<a.length;s+=3){var u=a[s],f=a[s+1],y=u[qt]||null;if(typeof f=="function")y||B0(a);else if(y){var E=null;if(f&&f.hasAttribute("formAction")){if(u=f,y=f[qt]||null)E=y.formAction;else if(md(u)!==null)continue}else E=y.action;typeof E=="function"?a[s+1]=E:(a.splice(s,3),s-=3),B0(a)}}}function F0(){function e(f){f.canIntercept&&f.info==="react-transition"&&f.intercept({handler:function(){return new Promise(function(y){return u=y})},focusReset:"manual",scroll:"manual"})}function n(){u!==null&&(u(),u=null),s||setTimeout(a,20)}function a(){if(!s&&!navigation.transition){var f=navigation.currentEntry;f&&f.url!=null&&navigation.navigate(f.url,{state:f.getState(),info:"react-transition",history:"replace"})}}if(typeof navigation=="object"){var s=!1,u=null;return navigation.addEventListener("navigate",e),navigation.addEventListener("navigatesuccess",n),navigation.addEventListener("navigateerror",n),setTimeout(a,100),function(){s=!0,navigation.removeEventListener("navigate",e),navigation.removeEventListener("navigatesuccess",n),navigation.removeEventListener("navigateerror",n),u!==null&&(u(),u=null)}}}function vd(e){this._internalRoot=e}Ku.prototype.render=vd.prototype.render=function(e){var n=this._internalRoot;if(n===null)throw Error(r(409));var a=n.current,s=ii();D0(a,s,e,n,null,null)},Ku.prototype.unmount=vd.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var n=e.containerInfo;D0(e.current,2,null,e,null,null),Pu(),n[Bt]=null}};function Ku(e){this._internalRoot=e}Ku.prototype.unstable_scheduleHydration=function(e){if(e){var n=ot();e={blockedOn:null,target:e,priority:n};for(var a=0;a<nr.length&&n!==0&&n<nr[a].priority;a++);nr.splice(a,0,e),a===0&&z0(e)}};var H0=t.version;if(H0!=="19.3.1")throw Error(r(527,H0,"19.3.1"));j.findDOMNode=function(e){var n=e._reactInternals;if(n===void 0)throw typeof e.render=="function"?Error(r(188)):(e=Object.keys(e).join(","),Error(r(268,e)));return e=v(n),e=e!==null?g(e):null,e=e===null?null:e.stateNode,e};var GE={bundleType:0,version:"19.3.1",rendererPackageName:"react-dom",currentDispatcherRef:Ae,reconcilerVersion:"19.3.1"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var Ju=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!Ju.isDisabled&&Ju.supportsFiber)try{wt=Ju.inject(GE),Xt=Ju}catch{}}return fl.createRoot=function(e,n){if(!l(e))throw Error(r(299));var a=!1,s="",u=Cg,f=Dg,y=Lg;return n!=null&&(n.unstable_strictMode===!0&&(a=!0),n.identifierPrefix!==void 0&&(s=n.identifierPrefix),n.onUncaughtError!==void 0&&(u=n.onUncaughtError),n.onCaughtError!==void 0&&(f=n.onCaughtError),n.onRecoverableError!==void 0&&(y=n.onRecoverableError)),n=R0(e,1,!1,null,null,a,s,null,u,f,y,F0),e[Bt]=n.current,qh(e),new vd(n)},fl.hydrateRoot=function(e,n,a){if(!l(e))throw Error(r(299));var s=!1,u="",f=Cg,y=Dg,E=Lg,I=null;return a!=null&&(a.unstable_strictMode===!0&&(s=!0),a.identifierPrefix!==void 0&&(u=a.identifierPrefix),a.onUncaughtError!==void 0&&(f=a.onUncaughtError),a.onCaughtError!==void 0&&(y=a.onCaughtError),a.onRecoverableError!==void 0&&(E=a.onRecoverableError),a.formState!==void 0&&(I=a.formState)),n=R0(e,1,!0,n,a??null,s,u,I,f,y,E,F0),n.context=C0(null),a=n.current,s=ii(),s=ct(s),u=Ha(s),u.callback=null,Ga(a,u,s),a=s,n.current.lanes=a,ye(n,a),qi(n),e[Bt]=n.current,qh(e),new Ku(n)},fl.version="19.3.1",fl}var Q0;function KE(){if(Q0)return yd.exports;Q0=1;function o(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(o)}catch(t){console.error(t)}}return o(),yd.exports=QE(),yd.exports}var JE=KE(),ve=Mp();/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $E=o=>o==null?void 0:o.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase();/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function eb(o,t,i=[]){if(t==null)throw new Error("[lucide]: iconNode is required when icon name is used");return{name:$E(o),size:24,node:t,...i.length>0?{aliases:i}:{}}}/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tb=o=>{let t="",i=!1;for(const r of o){if(r==="-"||r==="_"||r<=" "){i=t.length>0;continue}t.length===0?t+=r.toLowerCase():t+=i?r.toUpperCase():r,i=!1}return t};/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nb=o=>{const t=tb(o);return t.charAt(0).toUpperCase()+t.slice(1)};/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const op=(...o)=>o.filter((t,i,r)=>!!t&&t.trim()!==""&&r.indexOf(t)===i).join(" ").trim();/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ir={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function bd(o){return o!=null}function ib(o,t={}){var _,M;const i=t.attributeNames??{},r=b=>i[b]??b,l=o.size??o.width??Ir.width,c=o.size??o.height??Ir.height,d=((_=o.aliases)==null?void 0:_.filter(b=>typeof b=="string"&&b.trim()!=="").map(b=>`lucide-${b}`))??[],h=[...o.name?[`lucide-${o.name}`]:[],...d],p=((M=t.className)==null?void 0:M.split(" ").filter(Boolean))??[],v=t.includeDefaultClasses===!1?op(...p):op("lucide",...h,...p),g=t.absoluteStrokeWidth?Number(t.strokeWidth??Ir["stroke-width"])*Number(o.size??o.width??Ir.width)/Number(t.size??t.width??Ir.width):t.strokeWidth??Ir["stroke-width"];return["svg",{...Object.entries(Ir).reduce((b,[A,S])=>(b[r(A)]=S,b),{}),..."color"in t&&t.color&&{[r("stroke")]:t.color},..."size"in t&&bd(t.size)&&{[r("width")]:t.size,[r("height")]:t.size},..."width"in t&&bd(t.width)&&{[r("width")]:t.width},..."height"in t&&bd(t.height)&&{[r("height")]:t.height},[r("stroke-width")]:g,...v&&{[r("class")]:v},[r("viewBox")]:`0 0 ${l} ${c}`,...t.hasA11yProp===!1?{[r("aria-hidden")]:"true"}:{},..."attributes"in t&&t.attributes},o.node.map(b=>{const[A,S,x]=b,z=t.nonScalingStroke?{[r("vector-effect")]:"non-scaling-stroke",...S}:S;return x?[A,z,x]:[A,z]})]}/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function ab(o,t={}){return ib(o,{...t,attributeNames:{...t.attributeNames,class:"className","stroke-width":"strokeWidth","stroke-linecap":"strokeLinecap","stroke-linejoin":"strokeLinejoin","vector-effect":"vectorEffect"}})}/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rb=o=>{for(const t in o)if(t.startsWith("aria-")||t==="role"||t==="title")return!0;return!1},sb=ve.createContext({}),ob=()=>ve.useContext(sb),lb=ve.forwardRef(({color:o,size:t,width:i,height:r,strokeWidth:l,absoluteStrokeWidth:c,nonScalingStroke:d,className:h="",children:p,iconNode:v=[],icon:g={node:v,aliases:[],size:24},...m},_)=>{const{size:M=24,strokeWidth:b=2,absoluteStrokeWidth:A=!1,nonScalingStroke:S=!1,color:x="currentColor",className:z=""}=ob()??{},D=!!p||rb(m),[O,B,H=[]]=ab(g,{color:o??x,width:i??t??M,height:r??t??M,strokeWidth:l??b,absoluteStrokeWidth:c??A,nonScalingStroke:d??S,className:op(z,h),hasA11yProp:D,attributes:m});return ve.createElement(O,{ref:_,...B},[...H.map(([C,J])=>ve.createElement(C,J)),...Array.isArray(p)?p:[p]])});/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */function At(o,t=[],i=[]){const r=typeof o=="string"?eb(o,t,i):o,l=ve.forwardRef(({className:c,...d},h)=>ve.createElement(lb,{ref:h,icon:r,className:c,...d}));return r.name&&(l.displayName=nb(r.name)),l}/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Uy={name:"arrow-down",size:24,node:[["path",{d:"M12 5v14",key:"s699le"}],["path",{d:"m19 12-7 7-7-7",key:"1idqje"}]]};Uy.node;const ub=At(Uy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ny={name:"arrow-left",size:24,node:[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]};Ny.node;const Oy=At(Ny);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Py={name:"arrow-up",size:24,node:[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]]};Py.node;const cb=At(Py);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const zy={name:"check",size:24,node:[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]};zy.node;const Ep=At(zy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Iy={name:"chevron-left",size:24,node:[["path",{d:"m15 18-6-6 6-6",key:"1wnfg3"}]]};Iy.node;const fb=At(Iy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const By={name:"chevron-right",size:24,node:[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]]};By.node;const hb=At(By);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fy={name:"copy",size:24,node:[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]};Fy.node;const db=At(Fy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hy={name:"download",size:24,node:[["path",{d:"M12 15V3",key:"m9g1x1"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["path",{d:"m7 10 5 5 5-5",key:"brsn70"}]]};Hy.node;const pb=At(Hy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gy={name:"eye",size:24,node:[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",key:"1nclc0"}],["circle",{cx:"12",cy:"12",r:"3",key:"1v7zrd"}]]};Gy.node;const mb=At(Gy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vy={name:"globe",size:24,node:[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",key:"13o1zl"}],["path",{d:"M2 12h20",key:"9i4pu4"}]]};Vy.node;const gb=At(Vy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const jy={name:"grid-2x2",size:24,node:[["path",{d:"M12 3v18",key:"108xh3"}],["path",{d:"M3 12h18",key:"1i2n21"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2",key:"h1oib"}]],aliases:["grid-2-x-2"]};jy.node;const vb=At(jy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ky={name:"grip-vertical",size:24,node:[["circle",{cx:"9",cy:"12",r:"1",key:"1vctgf"}],["circle",{cx:"9",cy:"5",r:"1",key:"hp0tcf"}],["circle",{cx:"9",cy:"19",r:"1",key:"fkjjf6"}],["circle",{cx:"15",cy:"12",r:"1",key:"1tmaij"}],["circle",{cx:"15",cy:"5",r:"1",key:"19l28e"}],["circle",{cx:"15",cy:"19",r:"1",key:"f4zoj3"}]]};ky.node;const _b=At(ky);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xy={name:"image-off",size:24,node:[["line",{x1:"2",x2:"22",y1:"2",y2:"22",key:"a6p6uj"}],["path",{d:"M10.41 10.41a2 2 0 1 1-2.83-2.83",key:"1bzlo9"}],["line",{x1:"13.5",x2:"6",y1:"13.5",y2:"21",key:"1q0aeu"}],["line",{x1:"18",x2:"21",y1:"12",y2:"15",key:"5mozeu"}],["path",{d:"M3.59 3.59A1.99 1.99 0 0 0 3 5v14a2 2 0 0 0 2 2h14c.55 0 1.052-.22 1.41-.59",key:"mmje98"}],["path",{d:"M21 15V5a2 2 0 0 0-2-2H9",key:"43el77"}]]};Xy.node;const yb=At(Xy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wy={name:"image-plus",size:24,node:[["path",{d:"M16 5h6",key:"1vod17"}],["path",{d:"M19 2v6",key:"4bpg5p"}],["path",{d:"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5",key:"1ue2ih"}],["path",{d:"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21",key:"1xmnt7"}],["circle",{cx:"9",cy:"9",r:"2",key:"af1f0g"}]]};Wy.node;const xb=At(Wy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const qy={name:"key-round",size:24,node:[["path",{d:"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",key:"1s6t7t"}],["circle",{cx:"16.5",cy:"7.5",r:".5",fill:"currentColor",key:"w0ekpg"}]]};qy.node;const Sb=At(qy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yy={name:"layers",size:24,node:[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",key:"zw3jo"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",key:"1wduqc"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",key:"kqbvx6"}]],aliases:["layers-3"]};Yy.node;const Mb=At(Yy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zy={name:"link-2",size:24,node:[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2",key:"8i5ue5"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2",key:"1b9ql8"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12",key:"1jonct"}]]};Zy.node;const Eb=At(Zy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qy={name:"monitor",size:24,node:[["rect",{width:"20",height:"14",x:"2",y:"3",rx:"2",key:"48i651"}],["line",{x1:"8",x2:"16",y1:"21",y2:"21",key:"1svkeh"}],["line",{x1:"12",x2:"12",y1:"17",y2:"21",key:"vw1qmm"}]]};Qy.node;const bb=At(Qy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ky={name:"plus",size:24,node:[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]]};Ky.node;const El=At(Ky);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jy={name:"redo-2",size:24,node:[["path",{d:"m15 14 5-5-5-5",key:"12vg1m"}],["path",{d:"M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13",key:"6uklza"}]]};Jy.node;const Tb=At(Jy);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $y={name:"refresh-cw",size:24,node:[["path",{d:"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8",key:"v9h5vc"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}],["path",{d:"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16",key:"3uifl3"}],["path",{d:"M8 16H3v5",key:"1cv678"}]]};$y.node;const Ab=At($y);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ex={name:"rotate-ccw",size:24,node:[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]};ex.node;const wb=At(ex);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tx={name:"search",size:24,node:[["path",{d:"m21 21-4.34-4.34",key:"14j7rj"}],["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}]]};tx.node;const nx=At(tx);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ix={name:"shirt",size:24,node:[["path",{d:"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z",key:"1wgbhj"}]]};ix.node;const ax=At(ix);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rx={name:"smartphone",size:24,node:[["rect",{width:"14",height:"20",x:"5",y:"2",rx:"2",ry:"2",key:"1yt0o3"}],["path",{d:"M12 18h.01",key:"mhygvu"}]]};rx.node;const Rb=At(rx);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sx={name:"sun",size:24,node:[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]]};sx.node;const Cb=At(sx);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ox={name:"trash",size:24,node:[["path",{d:"M10 11v6",key:"nco0om"}],["path",{d:"M14 11v6",key:"outv1u"}],["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",key:"miytrc"}],["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",key:"e791ji"}]],aliases:["trash-2"]};ox.node;const Db=At(ox);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lx={name:"triangles-centerline-dashed-horizontal",size:24,node:[["path",{d:"M10 12H8",key:"s88cx1"}],["path",{d:"M16 12h-2",key:"10asgb"}],["path",{d:"M22 12h-2",key:"14jgyd"}],["path",{d:"M4 12H2",key:"rhcxmi"}],["path",{d:"M7.298 20.288A1 1 0 008 22h8a1 1 0 00.703-1.712l-3.991-3.99a1 1 0 00-1.424-.001z",key:"15ue1v"}],["path",{d:"M7.298 3.712A1 1 0 018 2h8a1 1 0 01.703 1.712l-3.991 3.99a1 1 0 01-1.424.001z",key:"lzh03e"}]],aliases:["flip-horizontal-2"]};lx.node;const Lb=At(lx);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ux={name:"undo-2",size:24,node:[["path",{d:"M9 14 4 9l5-5",key:"102s5s"}],["path",{d:"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",key:"f3b9sd"}]]};ux.node;const Ub=At(ux);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const cx={name:"upload",size:24,node:[["path",{d:"M12 3v12",key:"1x0j5s"}],["path",{d:"m17 8-5-5-5 5",key:"7q97r8"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}]]};cx.node;const lp=At(cx);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fx={name:"user-round",size:24,node:[["circle",{cx:"12",cy:"8",r:"5",key:"1hypcn"}],["path",{d:"M20 21a8 8 0 0 0-16 0",key:"rfgkzh"}]],aliases:["user-2"]};fx.node;const wc=At(fx);/**
 * @license lucide-react v1.60.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hx={name:"x",size:24,node:[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]};hx.node;const dx=At(hx),Nb="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAE1klEQVR42sWXUWhcRRSG78y9d5NuY2wRRCJWDCWK+qa0grYParGI2AfBtBSLRiKlglIfBAUJCD74lBYEQaviQy1V7IMoCq1Cmkj1QZT61JYUFIVIxdQm283u3pnxO/fOXa7bbJJLSbswzNyZM+f8c85/zsxGwXX+6c4Ja62mqesCQAxrrS3NCZBrCkAMiuFGozHsnBsQIPyi1QbQdjVGQ6WUSZLkFJ+tKIq2emAxXSLgVtUDALB+2ArDcAtATjB3M4ZbPiTRanCjDYDT68wl6m/pAfGINfYcQF4WLwAiyYGIt1bDA+npXOC+lZ5Y1HWo+wFyAKtnk2byCsZvEiASKh+e6GrJqjoyQE64njaN4fXGmEQwMY5TUMZcxPhn9B9XKpXvi3vFaSJSlitt9Ll76Wf5fD1zS2Bpkcl+wo11rI/GcTxFaE43m80xPHev7C2GaGxsTJf2QGc2mJb5QEd6xBrTcC6IhRwpJE4peAETennxwA8MDwPgKO1CHh4BVRqAj+swaXiYUx9CyfPOYsTZJstRuidzsvUtCqNQ+RBdAvxHqqbe0v36Qn6YFQPwxcji3l/Z+DOH3MN4hKX3Gev0tMa2VOoNRbBdBkbhFT4AknPlEvKj6Pg017nSu0D7lPyOTc+gaApFx2k3omicAC+IEfwf+bRN8pAAQrhCxEwT+X7mjgJ+rxhfKm3VYvGHXFsg2smCZ95j/u35+fm5arX6BA7YzYG35tnhT90SICrzjEFeOBBQ2u/q7e09080T//OAGBdBUmyS/guveIGNL7A2vbZa/RyjPdSHV5l/gOVnkfuE8T8CRoiJcfFKCG+EMwEH2dXt5u1GQu0vIqkHv6BzAwZqCPaI69tyxpzHt6cANonnponJRmKxH/khyVkREVA2sYeANtotK6647fKYoXiWfjO6vkTRfVl1NA0gS22I4cIgRxpkejcyDavUMTiyH0OPIf+SByHnrpV6kOSh8CBmSMf7odle2P8bRntQvoY+yrxgA18tKwDfhexXjGuk0bvIVby6udIACnxQAiRxyYzS6mHG21A+juFJDP/O979p+oWhKnjwNTYPsPe0rxbxUgCWfHBIqqVVMTFCth3KqQPQeMpZcwTjTWE6JFtDuq1jfCttM/NPAWgHe2bS46ngzlKVsAsh70D5+eIaHqiLu2kNUm8OTX8w/lFZ+xPB30k4nkaGSqUu1xfqG/v6+mYWI+KyD4x8k0vcTu67I56MCTsFnHgo6AAm9eBN5gdZfs7PfQ2gx4uHWjGAYoFqtVqPaqUPUgfubhskM1j7CyrcIvpQHgsoDH0oNyXh2ORBfMPak/LCyq/+ZTmwSFac4PMeKuVDKLiNS7hBRtyA8mG+N0BO6GGtHAvDI8wfByAZmj7ztsOVg+zfNzExEfoyHpR64xVjyHX9DiR7EGC3+8eL8xdT9o5Q6fNuwV9YUjdiwE1D6yHPq9QLpZ7dKRd8OGxgj0U6etG7V2LqOCn3JW+FKMwvn7UdwSQlVS+Dy6U40I0T9FKmx5najheqBSL+yfpJ1uVCm2W8CfDypjwnpbpUFiwHQsa1Wm2AC2xILqqUkM6dwWC9KA+BtzEnN+gbxb1X9c6XlFLZzywGMH9p5+ErXYhKAFH5/wonzya6ztexf75fMX/N/gV3+/0HfrMT5/WQUMoAAAAASUVORK5CYII=";async function Ob(o,t={},i){return window.__TAURI_INTERNALS__.invoke(o,t,i)}function Pb(){return!!(globalThis||window).isTauri}function zb(o){return(o instanceof Error?o.message:String(o)).replace(new RegExp("(?<![\\w/.\\-])([Cc])ape(s?)\\b(?![/-])","g"),"$1loak$2")}function Ib({base:o,revision:t,allowRandom:i=!1,disabled:r=!1,request:l,showHeading:c=!0}){const[d,h]=ve.useState([]),[p,v]=ve.useState(""),[g,m]=ve.useState("1"),[_,M]=ve.useState(null),[b,A]=ve.useState(null),[S,x]=ve.useState(""),[z,D]=ve.useState(!1),O=ve.useRef(0),B=ve.useRef(0);async function H(){const he=++B.current,oe=await l(o);if(he!==B.current)return;const W=oe.items;h(W),M(ie=>W.some($=>$.id===(ie==null?void 0:ie.id)&&($.revokedAt||($.usedCount??+!!$.claimedAt)>=($.maxUses??1)))?null:ie)}ve.useEffect(()=>{const he=++O.current;M(null),h([]),x(""),D(!1),A(null);const oe=()=>H().catch(ie=>{O.current===he&&x(String(ie))});oe();const W=setInterval(()=>{document.hidden||oe()},15e3);return()=>{++O.current,++B.current,clearInterval(W)}},[o,t,l]);const C=async(he,oe)=>{const W=O.current;A(he),x("");try{await oe()}catch(ie){W===O.current&&x(String(ie))}finally{W===O.current&&A(null)}},J=Number(g),R=(p?/^[A-Z0-9]{1,32}$/.test(p):i&&J===1)&&Number.isInteger(J)&&J>=1&&J<=1e6,N=!!b||r;return T.jsxs("section",{className:"cape-code-body","aria-label":"Redemption codes",children:[c&&T.jsx("h3",{children:"Redemption codes"}),T.jsxs("form",{className:"cape-code-form",onSubmit:he=>{he.preventDefault(),!(!R||N)&&C("generate",async()=>{const oe=await l(o,"POST",p?{expectedRevision:t,code:p,maxUses:J}:{expectedRevision:t});M(oe),D(!1),v(""),await H()})},children:[T.jsxs("label",{children:["Code",T.jsx("input",{value:p,onChange:he=>v(he.target.value.toUpperCase()),maxLength:32,pattern:"[A-Z0-9]+",placeholder:i?"Auto-generated":"e.g. CREATOR10",required:!i,disabled:N,autoComplete:"off",spellCheck:!1})]}),T.jsxs("label",{children:["Use limit",T.jsx("input",{type:"number",min:1,max:1e6,step:1,required:!0,value:g,disabled:N,onChange:he=>m(he.target.value)})]}),T.jsxs("button",{type:"submit",disabled:N||!R,"aria-busy":b==="generate",children:[T.jsx(El,{size:15}),b==="generate"?"Generating…":"Generate code"]})]}),_&&T.jsxs("div",{className:"cape-code-fresh",children:[T.jsxs("div",{children:[T.jsx("small",{children:"Copy this code before leaving."}),T.jsx("input",{"aria-label":"New redeem code",readOnly:!0,value:_.code,onFocus:he=>he.target.select()})]}),T.jsxs("button",{"aria-label":"Copy redeem code",disabled:N,onClick:()=>C("copy",async()=>{await navigator.clipboard.writeText(_.code),D(!0)}),children:[z?T.jsx(Ep,{size:16}):T.jsx(db,{size:16})," ",z?"Copied":"Copy"]})]}),d.length>0&&T.jsx("div",{className:"cape-code-list","aria-label":"Generated codes",children:d.map(he=>{const oe=he.usedCount??+!!he.claimedAt,W=he.maxUses??1,ie=he.revokedAt?"Revoked":oe>=W?W===1?"Claimed":"Fully redeemed":"Available";return T.jsxs("div",{className:"cape-code-row",children:[T.jsxs("code",{children:["••••–",he.suffix]}),T.jsxs("span",{children:[oe.toLocaleString()," / ",W.toLocaleString()," used"]}),T.jsx("small",{children:ie}),ie==="Available"&&T.jsx("button",{disabled:N,onClick:()=>C(he.id,async()=>{await l(o+"/"+he.id+"/revoke","POST",{expectedRevision:t}),await H()}),children:"Revoke"})]},he.id)})}),S&&T.jsx("p",{role:"alert",className:"cape-code-error",children:S})]})}const Al="thumbnails",K0=256;let $u;function px(){return $u||($u=new Promise((o,t)=>{const i=indexedDB.open("delight-admin-cape-previews",1);i.onupgradeneeded=()=>{i.result.createObjectStore(Al,{keyPath:"id"}).createIndex("savedAt","savedAt")},i.onsuccess=()=>{const r=i.result;r.onversionchange=()=>{r.close(),$u=void 0},o(r)},i.onerror=()=>t(i.error)})),$u}async function Bb(o,t){try{const i=await px();return await new Promise((r,l)=>{const c=i.transaction(Al).objectStore(Al).get(o);c.onsuccess=()=>{var d;return r(((d=c.result)==null?void 0:d.revision)===t?c.result.image:void 0)},c.onerror=()=>l(c.error)})}catch{return}}async function Fb(o,t,i){try{const r=await px();await new Promise((l,c)=>{const d=r.transaction(Al,"readwrite"),h=d.objectStore(Al);h.put({id:o,revision:t,image:i,savedAt:Date.now()});const p=h.count();p.onsuccess=()=>{if(p.result<=K0)return;const v=h.index("savedAt").getAllKeys(void 0,p.result-K0);v.onsuccess=()=>v.result.forEach(g=>h.delete(g))},d.oncomplete=()=>l(),d.onabort=()=>c(d.error)})}catch{}}const Hb=[["all","All"],["shop","In Shop"],["code","Code-only"],["locker","Locker only"],["archived","Archived"]];function J0(o){return o.published?o.requiresCode?"code":o.shopListed===!1?"locker":"shop":"archived"}function Gb(o){return J0(o)==="shop"&&o.featured?"Featured in Shop":Hb.find(([t])=>t===J0(o))[1]}async function Vb(o){const t=new Image;t.src="data:image/png;base64,"+o,await t.decode();const i=document.createElement("canvas");i.width=160,i.height=256;const r=i.getContext("2d"),l=t.width/64,c=t.height/32;return r.imageSmoothingEnabled=!1,r.drawImage(t,l,c,l*10,c*16,0,0,i.width,i.height),i.toDataURL()}function mx(o,t=""){const i=new Map,r=[];let l=0;function c(){l<2&&r.length&&r.shift()()}function d(h,p){return new Promise((v,g)=>{r.push(()=>{l++,o(h.id).then(async m=>{if(m.revision!==h.revision)throw Error("Cloak preview was updated");const _=await Vb(m.texture);return await Fb(p,h.revision,_),_}).then(v,g).finally(()=>{l--,c()})}),c()})}return h=>{const p=h.id+"/"+h.revision,v=i.get(p);if(v)return v;for(const _ of i.keys())_.startsWith(h.id+"/")&&i.delete(_);const g=t?t+"/"+h.id:h.id,m=Bb(g,h.revision).then(_=>_??d(h,g));return i.set(p,m),m.catch(()=>{i.get(p)===m&&i.delete(p)}),m}}function jb(o,t){return mx(async i=>{const{version:r,texture:l}=await o(i);return{revision:String(r),texture:l}},t)}function gx({cape:o,load:t,compact:i=!1}){const r=ve.useRef(null),[l,c]=ve.useState(null),[d,h]=ve.useState(!1);return ve.useEffect(()=>{if(!r.current)return;let p=!0;const v=new IntersectionObserver(g=>{g.some(m=>m.isIntersecting)&&(v.disconnect(),t(o).then(m=>{p&&c(m)},()=>{p&&h(!0)}))},{rootMargin:"140px"});return v.observe(r.current),()=>{p=!1,v.disconnect()}},[o.id,o.revision,t]),T.jsx("div",{ref:r,className:`cape-library-art cosmetic-preview-surface${i?" compact":""}`,"data-state":l?"ready":d?"unavailable":"loading","aria-hidden":"true",children:l?T.jsx("div",{className:"cape-library-object",children:T.jsx("img",{src:l,alt:""})}):d?T.jsx(yb,{size:i?15:22}):!i&&T.jsx(ax,{size:22})})}const vx=[[31,0,9,1],[32,1,2,1],[34,2,8,1],[34,3,9,1],[35,4,9,1],[35,5,9,1],[35,6,9,1],[35,7,10,1],[35,8,10,1],[35,9,10,1],[35,10,10,1],[22,11,1,1],[36,11,10,1],[22,12,1,1],[36,12,10,1],[22,13,1,1],[36,13,10,1],[22,14,1,1],[36,14,10,1],[22,15,1,1],[36,15,10,1],[22,16,1,1],[37,16,9,1],[22,17,1,1],[37,17,9,1],[22,18,1,1],[37,18,9,1],[22,19,1,1],[38,19,8,1],[22,20,1,1],[38,20,8,1],[22,21,1,1],[39,21,7,1]];/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const bp="156",Fs={ROTATE:0,DOLLY:1,PAN:2},Hs={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},kb=0,$0=1,Xb=2,_x=1,Wb=2,Sa=3,Qi=0,Qn=1,Mi=2,Ta=0,co=1,e_=2,t_=3,n_=4,qb=5,oo=100,Yb=101,Zb=102,i_=103,a_=104,Qb=200,Kb=201,Jb=202,$b=203,yx=204,xx=205,e1=206,t1=207,n1=208,i1=209,a1=210,r1=0,s1=1,o1=2,up=3,l1=4,u1=5,c1=6,f1=7,Sx=0,h1=1,d1=2,cr=0,p1=1,m1=2,g1=3,v1=4,_1=5,Mx=300,ho=301,po=302,Oc=303,cp=304,Fc=306,fp=1e3,Ui=1001,hp=1002,en=1003,r_=1004,Td=1005,xi=1006,y1=1007,wl=1008,fr=1009,x1=1010,S1=1011,Tp=1012,Ex=1013,ur=1014,Ea=1015,mo=1016,bx=1017,Tx=1018,Xr=1020,M1=1021,Ni=1023,E1=1024,b1=1025,Wr=1026,go=1027,T1=1028,Ax=1029,A1=1030,wx=1031,Rx=1033,Ad=33776,wd=33777,Rd=33778,Cd=33779,s_=35840,o_=35841,l_=35842,u_=35843,w1=36196,c_=37492,f_=37496,h_=37808,d_=37809,p_=37810,m_=37811,g_=37812,v_=37813,__=37814,y_=37815,x_=37816,S_=37817,M_=37818,E_=37819,b_=37820,T_=37821,Dd=36492,A_=36494,w_=36495,R1=36283,R_=36284,C_=36285,D_=36286,Cx=3e3,qr=3001,C1=3200,D1=3201,Dx=0,L1=1,Yr="",Zt="srgb",Ki="srgb-linear",Hc="display-p3",Ld=7680,U1=519,N1=512,O1=513,P1=514,z1=515,I1=516,B1=517,F1=518,H1=519,dp=35044,L_="300 es",pp=1035,ba=2e3,Pc=2001;class Qr{addEventListener(t,i){this._listeners===void 0&&(this._listeners={});const r=this._listeners;r[t]===void 0&&(r[t]=[]),r[t].indexOf(i)===-1&&r[t].push(i)}hasEventListener(t,i){if(this._listeners===void 0)return!1;const r=this._listeners;return r[t]!==void 0&&r[t].indexOf(i)!==-1}removeEventListener(t,i){if(this._listeners===void 0)return;const l=this._listeners[t];if(l!==void 0){const c=l.indexOf(i);c!==-1&&l.splice(c,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const r=this._listeners[t.type];if(r!==void 0){t.target=this;const l=r.slice(0);for(let c=0,d=l.length;c<d;c++)l[c].call(this,t);t.target=null}}}const Un=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Rc=Math.PI/180,mp=180/Math.PI;function hr(){const o=Math.random()*4294967295|0,t=Math.random()*4294967295|0,i=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(Un[o&255]+Un[o>>8&255]+Un[o>>16&255]+Un[o>>24&255]+"-"+Un[t&255]+Un[t>>8&255]+"-"+Un[t>>16&15|64]+Un[t>>24&255]+"-"+Un[i&63|128]+Un[i>>8&255]+"-"+Un[i>>16&255]+Un[i>>24&255]+Un[r&255]+Un[r>>8&255]+Un[r>>16&255]+Un[r>>24&255]).toLowerCase()}function jn(o,t,i){return Math.max(t,Math.min(i,o))}function G1(o,t){return(o%t+t)%t}function Ud(o,t,i){return(1-i)*o+i*t}function U_(o){return(o&o-1)===0&&o!==0}function gp(o){return Math.pow(2,Math.floor(Math.log(o)/Math.LN2))}function Ma(o,t){switch(t.constructor){case Float32Array:return o;case Uint32Array:return o/4294967295;case Uint16Array:return o/65535;case Uint8Array:return o/255;case Int32Array:return Math.max(o/2147483647,-1);case Int16Array:return Math.max(o/32767,-1);case Int8Array:return Math.max(o/127,-1);default:throw new Error("Invalid component type.")}}function Ht(o,t){switch(t.constructor){case Float32Array:return o;case Uint32Array:return Math.round(o*4294967295);case Uint16Array:return Math.round(o*65535);case Uint8Array:return Math.round(o*255);case Int32Array:return Math.round(o*2147483647);case Int16Array:return Math.round(o*32767);case Int8Array:return Math.round(o*127);default:throw new Error("Invalid component type.")}}const V1={DEG2RAD:Rc};class Qe{constructor(t=0,i=0){Qe.prototype.isVector2=!0,this.x=t,this.y=i}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,i){return this.x=t,this.y=i,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,i){switch(t){case 0:this.x=i;break;case 1:this.y=i;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,i){return this.x=t.x+i.x,this.y=t.y+i.y,this}addScaledVector(t,i){return this.x+=t.x*i,this.y+=t.y*i,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,i){return this.x=t.x-i.x,this.y=t.y-i.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const i=this.x,r=this.y,l=t.elements;return this.x=l[0]*i+l[3]*r+l[6],this.y=l[1]*i+l[4]*r+l[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,i){return this.x=Math.max(t.x,Math.min(i.x,this.x)),this.y=Math.max(t.y,Math.min(i.y,this.y)),this}clampScalar(t,i){return this.x=Math.max(t,Math.min(i,this.x)),this.y=Math.max(t,Math.min(i,this.y)),this}clampLength(t,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(Math.max(t,Math.min(i,r)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const i=Math.sqrt(this.lengthSq()*t.lengthSq());if(i===0)return Math.PI/2;const r=this.dot(t)/i;return Math.acos(jn(r,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const i=this.x-t.x,r=this.y-t.y;return i*i+r*r}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,i){return this.x+=(t.x-this.x)*i,this.y+=(t.y-this.y)*i,this}lerpVectors(t,i,r){return this.x=t.x+(i.x-t.x)*r,this.y=t.y+(i.y-t.y)*r,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,i=0){return this.x=t[i],this.y=t[i+1],this}toArray(t=[],i=0){return t[i]=this.x,t[i+1]=this.y,t}fromBufferAttribute(t,i){return this.x=t.getX(i),this.y=t.getY(i),this}rotateAround(t,i){const r=Math.cos(i),l=Math.sin(i),c=this.x-t.x,d=this.y-t.y;return this.x=c*r-d*l+t.x,this.y=c*l+d*r+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class gt{constructor(t,i,r,l,c,d,h,p,v){gt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,i,r,l,c,d,h,p,v)}set(t,i,r,l,c,d,h,p,v){const g=this.elements;return g[0]=t,g[1]=l,g[2]=h,g[3]=i,g[4]=c,g[5]=p,g[6]=r,g[7]=d,g[8]=v,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const i=this.elements,r=t.elements;return i[0]=r[0],i[1]=r[1],i[2]=r[2],i[3]=r[3],i[4]=r[4],i[5]=r[5],i[6]=r[6],i[7]=r[7],i[8]=r[8],this}extractBasis(t,i,r){return t.setFromMatrix3Column(this,0),i.setFromMatrix3Column(this,1),r.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const i=t.elements;return this.set(i[0],i[4],i[8],i[1],i[5],i[9],i[2],i[6],i[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,i){const r=t.elements,l=i.elements,c=this.elements,d=r[0],h=r[3],p=r[6],v=r[1],g=r[4],m=r[7],_=r[2],M=r[5],b=r[8],A=l[0],S=l[3],x=l[6],z=l[1],D=l[4],O=l[7],B=l[2],H=l[5],C=l[8];return c[0]=d*A+h*z+p*B,c[3]=d*S+h*D+p*H,c[6]=d*x+h*O+p*C,c[1]=v*A+g*z+m*B,c[4]=v*S+g*D+m*H,c[7]=v*x+g*O+m*C,c[2]=_*A+M*z+b*B,c[5]=_*S+M*D+b*H,c[8]=_*x+M*O+b*C,this}multiplyScalar(t){const i=this.elements;return i[0]*=t,i[3]*=t,i[6]*=t,i[1]*=t,i[4]*=t,i[7]*=t,i[2]*=t,i[5]*=t,i[8]*=t,this}determinant(){const t=this.elements,i=t[0],r=t[1],l=t[2],c=t[3],d=t[4],h=t[5],p=t[6],v=t[7],g=t[8];return i*d*g-i*h*v-r*c*g+r*h*p+l*c*v-l*d*p}invert(){const t=this.elements,i=t[0],r=t[1],l=t[2],c=t[3],d=t[4],h=t[5],p=t[6],v=t[7],g=t[8],m=g*d-h*v,_=h*p-g*c,M=v*c-d*p,b=i*m+r*_+l*M;if(b===0)return this.set(0,0,0,0,0,0,0,0,0);const A=1/b;return t[0]=m*A,t[1]=(l*v-g*r)*A,t[2]=(h*r-l*d)*A,t[3]=_*A,t[4]=(g*i-l*p)*A,t[5]=(l*c-h*i)*A,t[6]=M*A,t[7]=(r*p-v*i)*A,t[8]=(d*i-r*c)*A,this}transpose(){let t;const i=this.elements;return t=i[1],i[1]=i[3],i[3]=t,t=i[2],i[2]=i[6],i[6]=t,t=i[5],i[5]=i[7],i[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const i=this.elements;return t[0]=i[0],t[1]=i[3],t[2]=i[6],t[3]=i[1],t[4]=i[4],t[5]=i[7],t[6]=i[2],t[7]=i[5],t[8]=i[8],this}setUvTransform(t,i,r,l,c,d,h){const p=Math.cos(c),v=Math.sin(c);return this.set(r*p,r*v,-r*(p*d+v*h)+d+t,-l*v,l*p,-l*(-v*d+p*h)+h+i,0,0,1),this}scale(t,i){return this.premultiply(Nd.makeScale(t,i)),this}rotate(t){return this.premultiply(Nd.makeRotation(-t)),this}translate(t,i){return this.premultiply(Nd.makeTranslation(t,i)),this}makeTranslation(t,i){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,i,0,0,1),this}makeRotation(t){const i=Math.cos(t),r=Math.sin(t);return this.set(i,-r,0,r,i,0,0,0,1),this}makeScale(t,i){return this.set(t,0,0,0,i,0,0,0,1),this}equals(t){const i=this.elements,r=t.elements;for(let l=0;l<9;l++)if(i[l]!==r[l])return!1;return!0}fromArray(t,i=0){for(let r=0;r<9;r++)this.elements[r]=t[r+i];return this}toArray(t=[],i=0){const r=this.elements;return t[i]=r[0],t[i+1]=r[1],t[i+2]=r[2],t[i+3]=r[3],t[i+4]=r[4],t[i+5]=r[5],t[i+6]=r[6],t[i+7]=r[7],t[i+8]=r[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Nd=new gt;function Lx(o){for(let t=o.length-1;t>=0;--t)if(o[t]>=65535)return!0;return!1}function zc(o){return document.createElementNS("http://www.w3.org/1999/xhtml",o)}function j1(){const o=zc("canvas");return o.style.display="block",o}const N_={};function bl(o){o in N_||(N_[o]=!0,console.warn(o))}function fo(o){return o<.04045?o*.0773993808:Math.pow(o*.9478672986+.0521327014,2.4)}function Od(o){return o<.0031308?o*12.92:1.055*Math.pow(o,.41666)-.055}const k1=new gt().fromArray([.8224621,.0331941,.0170827,.177538,.9668058,.0723974,-1e-7,1e-7,.9105199]),X1=new gt().fromArray([1.2249401,-.0420569,-.0196376,-.2249404,1.0420571,-.0786361,1e-7,0,1.0982735]);function W1(o){return o.convertSRGBToLinear().applyMatrix3(X1)}function q1(o){return o.applyMatrix3(k1).convertLinearToSRGB()}const Y1={[Ki]:o=>o,[Zt]:o=>o.convertSRGBToLinear(),[Hc]:W1},Z1={[Ki]:o=>o,[Zt]:o=>o.convertLinearToSRGB(),[Hc]:q1},yi={enabled:!0,get legacyMode(){return console.warn("THREE.ColorManagement: .legacyMode=false renamed to .enabled=true in r150."),!this.enabled},set legacyMode(o){console.warn("THREE.ColorManagement: .legacyMode=false renamed to .enabled=true in r150."),this.enabled=!o},get workingColorSpace(){return Ki},set workingColorSpace(o){console.warn("THREE.ColorManagement: .workingColorSpace is readonly.")},convert:function(o,t,i){if(this.enabled===!1||t===i||!t||!i)return o;const r=Y1[t],l=Z1[i];if(r===void 0||l===void 0)throw new Error(`Unsupported color space conversion, "${t}" to "${i}".`);return l(r(o))},fromWorkingColorSpace:function(o,t){return this.convert(o,this.workingColorSpace,t)},toWorkingColorSpace:function(o,t){return this.convert(o,t,this.workingColorSpace)}};let Gs;class Ux{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Gs===void 0&&(Gs=zc("canvas")),Gs.width=t.width,Gs.height=t.height;const r=Gs.getContext("2d");t instanceof ImageData?r.putImageData(t,0,0):r.drawImage(t,0,0,t.width,t.height),i=Gs}return i.width>2048||i.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),i.toDataURL("image/jpeg",.6)):i.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const i=zc("canvas");i.width=t.width,i.height=t.height;const r=i.getContext("2d");r.drawImage(t,0,0,t.width,t.height);const l=r.getImageData(0,0,t.width,t.height),c=l.data;for(let d=0;d<c.length;d++)c[d]=fo(c[d]/255)*255;return r.putImageData(l,0,0),i}else if(t.data){const i=t.data.slice(0);for(let r=0;r<i.length;r++)i instanceof Uint8Array||i instanceof Uint8ClampedArray?i[r]=Math.floor(fo(i[r]/255)*255):i[r]=fo(i[r]);return{data:i,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Q1=0;class Nx{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Q1++}),this.uuid=hr(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const i=t===void 0||typeof t=="string";if(!i&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const r={uuid:this.uuid,url:""},l=this.data;if(l!==null){let c;if(Array.isArray(l)){c=[];for(let d=0,h=l.length;d<h;d++)l[d].isDataTexture?c.push(Pd(l[d].image)):c.push(Pd(l[d]))}else c=Pd(l);r.url=c}return i||(t.images[this.uuid]=r),r}}function Pd(o){return typeof HTMLImageElement<"u"&&o instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap?Ux.getDataURL(o):o.data?{data:Array.from(o.data),width:o.width,height:o.height,type:o.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let K1=0;class On extends Qr{constructor(t=On.DEFAULT_IMAGE,i=On.DEFAULT_MAPPING,r=Ui,l=Ui,c=xi,d=wl,h=Ni,p=fr,v=On.DEFAULT_ANISOTROPY,g=Yr){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:K1++}),this.uuid=hr(),this.name="",this.source=new Nx(t),this.mipmaps=[],this.mapping=i,this.channel=0,this.wrapS=r,this.wrapT=l,this.magFilter=c,this.minFilter=d,this.anisotropy=v,this.format=h,this.internalFormat=null,this.type=p,this.offset=new Qe(0,0),this.repeat=new Qe(1,1),this.center=new Qe(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof g=="string"?this.colorSpace=g:(bl("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=g===qr?Zt:Yr),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const i=t===void 0||typeof t=="string";if(!i&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const r={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(r.userData=this.userData),i||(t.textures[this.uuid]=r),r}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Mx)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case fp:t.x=t.x-Math.floor(t.x);break;case Ui:t.x=t.x<0?0:1;break;case hp:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case fp:t.y=t.y-Math.floor(t.y);break;case Ui:t.y=t.y<0?0:1;break;case hp:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return bl("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Zt?qr:Cx}set encoding(t){bl("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===qr?Zt:Yr}}On.DEFAULT_IMAGE=null;On.DEFAULT_MAPPING=Mx;On.DEFAULT_ANISOTROPY=1;class Qt{constructor(t=0,i=0,r=0,l=1){Qt.prototype.isVector4=!0,this.x=t,this.y=i,this.z=r,this.w=l}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,i,r,l){return this.x=t,this.y=i,this.z=r,this.w=l,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,i){switch(t){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;case 3:this.w=i;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,i){return this.x=t.x+i.x,this.y=t.y+i.y,this.z=t.z+i.z,this.w=t.w+i.w,this}addScaledVector(t,i){return this.x+=t.x*i,this.y+=t.y*i,this.z+=t.z*i,this.w+=t.w*i,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,i){return this.x=t.x-i.x,this.y=t.y-i.y,this.z=t.z-i.z,this.w=t.w-i.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const i=this.x,r=this.y,l=this.z,c=this.w,d=t.elements;return this.x=d[0]*i+d[4]*r+d[8]*l+d[12]*c,this.y=d[1]*i+d[5]*r+d[9]*l+d[13]*c,this.z=d[2]*i+d[6]*r+d[10]*l+d[14]*c,this.w=d[3]*i+d[7]*r+d[11]*l+d[15]*c,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const i=Math.sqrt(1-t.w*t.w);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let i,r,l,c;const p=t.elements,v=p[0],g=p[4],m=p[8],_=p[1],M=p[5],b=p[9],A=p[2],S=p[6],x=p[10];if(Math.abs(g-_)<.01&&Math.abs(m-A)<.01&&Math.abs(b-S)<.01){if(Math.abs(g+_)<.1&&Math.abs(m+A)<.1&&Math.abs(b+S)<.1&&Math.abs(v+M+x-3)<.1)return this.set(1,0,0,0),this;i=Math.PI;const D=(v+1)/2,O=(M+1)/2,B=(x+1)/2,H=(g+_)/4,C=(m+A)/4,J=(b+S)/4;return D>O&&D>B?D<.01?(r=0,l=.707106781,c=.707106781):(r=Math.sqrt(D),l=H/r,c=C/r):O>B?O<.01?(r=.707106781,l=0,c=.707106781):(l=Math.sqrt(O),r=H/l,c=J/l):B<.01?(r=.707106781,l=.707106781,c=0):(c=Math.sqrt(B),r=C/c,l=J/c),this.set(r,l,c,i),this}let z=Math.sqrt((S-b)*(S-b)+(m-A)*(m-A)+(_-g)*(_-g));return Math.abs(z)<.001&&(z=1),this.x=(S-b)/z,this.y=(m-A)/z,this.z=(_-g)/z,this.w=Math.acos((v+M+x-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,i){return this.x=Math.max(t.x,Math.min(i.x,this.x)),this.y=Math.max(t.y,Math.min(i.y,this.y)),this.z=Math.max(t.z,Math.min(i.z,this.z)),this.w=Math.max(t.w,Math.min(i.w,this.w)),this}clampScalar(t,i){return this.x=Math.max(t,Math.min(i,this.x)),this.y=Math.max(t,Math.min(i,this.y)),this.z=Math.max(t,Math.min(i,this.z)),this.w=Math.max(t,Math.min(i,this.w)),this}clampLength(t,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(Math.max(t,Math.min(i,r)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,i){return this.x+=(t.x-this.x)*i,this.y+=(t.y-this.y)*i,this.z+=(t.z-this.z)*i,this.w+=(t.w-this.w)*i,this}lerpVectors(t,i,r){return this.x=t.x+(i.x-t.x)*r,this.y=t.y+(i.y-t.y)*r,this.z=t.z+(i.z-t.z)*r,this.w=t.w+(i.w-t.w)*r,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,i=0){return this.x=t[i],this.y=t[i+1],this.z=t[i+2],this.w=t[i+3],this}toArray(t=[],i=0){return t[i]=this.x,t[i+1]=this.y,t[i+2]=this.z,t[i+3]=this.w,t}fromBufferAttribute(t,i){return this.x=t.getX(i),this.y=t.getY(i),this.z=t.getZ(i),this.w=t.getW(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class J1 extends Qr{constructor(t=1,i=1,r={}){super(),this.isRenderTarget=!0,this.width=t,this.height=i,this.depth=1,this.scissor=new Qt(0,0,t,i),this.scissorTest=!1,this.viewport=new Qt(0,0,t,i);const l={width:t,height:i,depth:1};r.encoding!==void 0&&(bl("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),r.colorSpace=r.encoding===qr?Zt:Yr),this.texture=new On(l,r.mapping,r.wrapS,r.wrapT,r.magFilter,r.minFilter,r.format,r.type,r.anisotropy,r.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=r.generateMipmaps!==void 0?r.generateMipmaps:!1,this.texture.internalFormat=r.internalFormat!==void 0?r.internalFormat:null,this.texture.minFilter=r.minFilter!==void 0?r.minFilter:xi,this.depthBuffer=r.depthBuffer!==void 0?r.depthBuffer:!0,this.stencilBuffer=r.stencilBuffer!==void 0?r.stencilBuffer:!1,this.depthTexture=r.depthTexture!==void 0?r.depthTexture:null,this.samples=r.samples!==void 0?r.samples:0}setSize(t,i,r=1){(this.width!==t||this.height!==i||this.depth!==r)&&(this.width=t,this.height=i,this.depth=r,this.texture.image.width=t,this.texture.image.height=i,this.texture.image.depth=r,this.dispose()),this.viewport.set(0,0,t,i),this.scissor.set(0,0,t,i)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;const i=Object.assign({},t.texture.image);return this.texture.source=new Nx(i),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class wa extends J1{constructor(t=1,i=1,r={}){super(t,i,r),this.isWebGLRenderTarget=!0}}class Ox extends On{constructor(t=null,i=1,r=1,l=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:i,height:r,depth:l},this.magFilter=en,this.minFilter=en,this.wrapR=Ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class $1 extends On{constructor(t=null,i=1,r=1,l=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:i,height:r,depth:l},this.magFilter=en,this.minFilter=en,this.wrapR=Ui,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Zr{constructor(t=0,i=0,r=0,l=1){this.isQuaternion=!0,this._x=t,this._y=i,this._z=r,this._w=l}static slerpFlat(t,i,r,l,c,d,h){let p=r[l+0],v=r[l+1],g=r[l+2],m=r[l+3];const _=c[d+0],M=c[d+1],b=c[d+2],A=c[d+3];if(h===0){t[i+0]=p,t[i+1]=v,t[i+2]=g,t[i+3]=m;return}if(h===1){t[i+0]=_,t[i+1]=M,t[i+2]=b,t[i+3]=A;return}if(m!==A||p!==_||v!==M||g!==b){let S=1-h;const x=p*_+v*M+g*b+m*A,z=x>=0?1:-1,D=1-x*x;if(D>Number.EPSILON){const B=Math.sqrt(D),H=Math.atan2(B,x*z);S=Math.sin(S*H)/B,h=Math.sin(h*H)/B}const O=h*z;if(p=p*S+_*O,v=v*S+M*O,g=g*S+b*O,m=m*S+A*O,S===1-h){const B=1/Math.sqrt(p*p+v*v+g*g+m*m);p*=B,v*=B,g*=B,m*=B}}t[i]=p,t[i+1]=v,t[i+2]=g,t[i+3]=m}static multiplyQuaternionsFlat(t,i,r,l,c,d){const h=r[l],p=r[l+1],v=r[l+2],g=r[l+3],m=c[d],_=c[d+1],M=c[d+2],b=c[d+3];return t[i]=h*b+g*m+p*M-v*_,t[i+1]=p*b+g*_+v*m-h*M,t[i+2]=v*b+g*M+h*_-p*m,t[i+3]=g*b-h*m-p*_-v*M,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,i,r,l){return this._x=t,this._y=i,this._z=r,this._w=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,i){const r=t._x,l=t._y,c=t._z,d=t._order,h=Math.cos,p=Math.sin,v=h(r/2),g=h(l/2),m=h(c/2),_=p(r/2),M=p(l/2),b=p(c/2);switch(d){case"XYZ":this._x=_*g*m+v*M*b,this._y=v*M*m-_*g*b,this._z=v*g*b+_*M*m,this._w=v*g*m-_*M*b;break;case"YXZ":this._x=_*g*m+v*M*b,this._y=v*M*m-_*g*b,this._z=v*g*b-_*M*m,this._w=v*g*m+_*M*b;break;case"ZXY":this._x=_*g*m-v*M*b,this._y=v*M*m+_*g*b,this._z=v*g*b+_*M*m,this._w=v*g*m-_*M*b;break;case"ZYX":this._x=_*g*m-v*M*b,this._y=v*M*m+_*g*b,this._z=v*g*b-_*M*m,this._w=v*g*m+_*M*b;break;case"YZX":this._x=_*g*m+v*M*b,this._y=v*M*m+_*g*b,this._z=v*g*b-_*M*m,this._w=v*g*m-_*M*b;break;case"XZY":this._x=_*g*m-v*M*b,this._y=v*M*m-_*g*b,this._z=v*g*b+_*M*m,this._w=v*g*m+_*M*b;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+d)}return i!==!1&&this._onChangeCallback(),this}setFromAxisAngle(t,i){const r=i/2,l=Math.sin(r);return this._x=t.x*l,this._y=t.y*l,this._z=t.z*l,this._w=Math.cos(r),this._onChangeCallback(),this}setFromRotationMatrix(t){const i=t.elements,r=i[0],l=i[4],c=i[8],d=i[1],h=i[5],p=i[9],v=i[2],g=i[6],m=i[10],_=r+h+m;if(_>0){const M=.5/Math.sqrt(_+1);this._w=.25/M,this._x=(g-p)*M,this._y=(c-v)*M,this._z=(d-l)*M}else if(r>h&&r>m){const M=2*Math.sqrt(1+r-h-m);this._w=(g-p)/M,this._x=.25*M,this._y=(l+d)/M,this._z=(c+v)/M}else if(h>m){const M=2*Math.sqrt(1+h-r-m);this._w=(c-v)/M,this._x=(l+d)/M,this._y=.25*M,this._z=(p+g)/M}else{const M=2*Math.sqrt(1+m-r-h);this._w=(d-l)/M,this._x=(c+v)/M,this._y=(p+g)/M,this._z=.25*M}return this._onChangeCallback(),this}setFromUnitVectors(t,i){let r=t.dot(i)+1;return r<Number.EPSILON?(r=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=r):(this._x=0,this._y=-t.z,this._z=t.y,this._w=r)):(this._x=t.y*i.z-t.z*i.y,this._y=t.z*i.x-t.x*i.z,this._z=t.x*i.y-t.y*i.x,this._w=r),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(jn(this.dot(t),-1,1)))}rotateTowards(t,i){const r=this.angleTo(t);if(r===0)return this;const l=Math.min(1,i/r);return this.slerp(t,l),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,i){const r=t._x,l=t._y,c=t._z,d=t._w,h=i._x,p=i._y,v=i._z,g=i._w;return this._x=r*g+d*h+l*v-c*p,this._y=l*g+d*p+c*h-r*v,this._z=c*g+d*v+r*p-l*h,this._w=d*g-r*h-l*p-c*v,this._onChangeCallback(),this}slerp(t,i){if(i===0)return this;if(i===1)return this.copy(t);const r=this._x,l=this._y,c=this._z,d=this._w;let h=d*t._w+r*t._x+l*t._y+c*t._z;if(h<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,h=-h):this.copy(t),h>=1)return this._w=d,this._x=r,this._y=l,this._z=c,this;const p=1-h*h;if(p<=Number.EPSILON){const M=1-i;return this._w=M*d+i*this._w,this._x=M*r+i*this._x,this._y=M*l+i*this._y,this._z=M*c+i*this._z,this.normalize(),this._onChangeCallback(),this}const v=Math.sqrt(p),g=Math.atan2(v,h),m=Math.sin((1-i)*g)/v,_=Math.sin(i*g)/v;return this._w=d*m+this._w*_,this._x=r*m+this._x*_,this._y=l*m+this._y*_,this._z=c*m+this._z*_,this._onChangeCallback(),this}slerpQuaternions(t,i,r){return this.copy(t).slerp(i,r)}random(){const t=Math.random(),i=Math.sqrt(1-t),r=Math.sqrt(t),l=2*Math.PI*Math.random(),c=2*Math.PI*Math.random();return this.set(i*Math.cos(l),r*Math.sin(c),r*Math.cos(c),i*Math.sin(l))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,i=0){return this._x=t[i],this._y=t[i+1],this._z=t[i+2],this._w=t[i+3],this._onChangeCallback(),this}toArray(t=[],i=0){return t[i]=this._x,t[i+1]=this._y,t[i+2]=this._z,t[i+3]=this._w,t}fromBufferAttribute(t,i){return this._x=t.getX(i),this._y=t.getY(i),this._z=t.getZ(i),this._w=t.getW(i),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class te{constructor(t=0,i=0,r=0){te.prototype.isVector3=!0,this.x=t,this.y=i,this.z=r}set(t,i,r){return r===void 0&&(r=this.z),this.x=t,this.y=i,this.z=r,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,i){switch(t){case 0:this.x=i;break;case 1:this.y=i;break;case 2:this.z=i;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,i){return this.x=t.x+i.x,this.y=t.y+i.y,this.z=t.z+i.z,this}addScaledVector(t,i){return this.x+=t.x*i,this.y+=t.y*i,this.z+=t.z*i,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,i){return this.x=t.x-i.x,this.y=t.y-i.y,this.z=t.z-i.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,i){return this.x=t.x*i.x,this.y=t.y*i.y,this.z=t.z*i.z,this}applyEuler(t){return this.applyQuaternion(O_.setFromEuler(t))}applyAxisAngle(t,i){return this.applyQuaternion(O_.setFromAxisAngle(t,i))}applyMatrix3(t){const i=this.x,r=this.y,l=this.z,c=t.elements;return this.x=c[0]*i+c[3]*r+c[6]*l,this.y=c[1]*i+c[4]*r+c[7]*l,this.z=c[2]*i+c[5]*r+c[8]*l,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const i=this.x,r=this.y,l=this.z,c=t.elements,d=1/(c[3]*i+c[7]*r+c[11]*l+c[15]);return this.x=(c[0]*i+c[4]*r+c[8]*l+c[12])*d,this.y=(c[1]*i+c[5]*r+c[9]*l+c[13])*d,this.z=(c[2]*i+c[6]*r+c[10]*l+c[14])*d,this}applyQuaternion(t){const i=this.x,r=this.y,l=this.z,c=t.x,d=t.y,h=t.z,p=t.w,v=p*i+d*l-h*r,g=p*r+h*i-c*l,m=p*l+c*r-d*i,_=-c*i-d*r-h*l;return this.x=v*p+_*-c+g*-h-m*-d,this.y=g*p+_*-d+m*-c-v*-h,this.z=m*p+_*-h+v*-d-g*-c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const i=this.x,r=this.y,l=this.z,c=t.elements;return this.x=c[0]*i+c[4]*r+c[8]*l,this.y=c[1]*i+c[5]*r+c[9]*l,this.z=c[2]*i+c[6]*r+c[10]*l,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,i){return this.x=Math.max(t.x,Math.min(i.x,this.x)),this.y=Math.max(t.y,Math.min(i.y,this.y)),this.z=Math.max(t.z,Math.min(i.z,this.z)),this}clampScalar(t,i){return this.x=Math.max(t,Math.min(i,this.x)),this.y=Math.max(t,Math.min(i,this.y)),this.z=Math.max(t,Math.min(i,this.z)),this}clampLength(t,i){const r=this.length();return this.divideScalar(r||1).multiplyScalar(Math.max(t,Math.min(i,r)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,i){return this.x+=(t.x-this.x)*i,this.y+=(t.y-this.y)*i,this.z+=(t.z-this.z)*i,this}lerpVectors(t,i,r){return this.x=t.x+(i.x-t.x)*r,this.y=t.y+(i.y-t.y)*r,this.z=t.z+(i.z-t.z)*r,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,i){const r=t.x,l=t.y,c=t.z,d=i.x,h=i.y,p=i.z;return this.x=l*p-c*h,this.y=c*d-r*p,this.z=r*h-l*d,this}projectOnVector(t){const i=t.lengthSq();if(i===0)return this.set(0,0,0);const r=t.dot(this)/i;return this.copy(t).multiplyScalar(r)}projectOnPlane(t){return zd.copy(this).projectOnVector(t),this.sub(zd)}reflect(t){return this.sub(zd.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const i=Math.sqrt(this.lengthSq()*t.lengthSq());if(i===0)return Math.PI/2;const r=this.dot(t)/i;return Math.acos(jn(r,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const i=this.x-t.x,r=this.y-t.y,l=this.z-t.z;return i*i+r*r+l*l}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,i,r){const l=Math.sin(i)*t;return this.x=l*Math.sin(r),this.y=Math.cos(i)*t,this.z=l*Math.cos(r),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,i,r){return this.x=t*Math.sin(i),this.y=r,this.z=t*Math.cos(i),this}setFromMatrixPosition(t){const i=t.elements;return this.x=i[12],this.y=i[13],this.z=i[14],this}setFromMatrixScale(t){const i=this.setFromMatrixColumn(t,0).length(),r=this.setFromMatrixColumn(t,1).length(),l=this.setFromMatrixColumn(t,2).length();return this.x=i,this.y=r,this.z=l,this}setFromMatrixColumn(t,i){return this.fromArray(t.elements,i*4)}setFromMatrix3Column(t,i){return this.fromArray(t.elements,i*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,i=0){return this.x=t[i],this.y=t[i+1],this.z=t[i+2],this}toArray(t=[],i=0){return t[i]=this.x,t[i+1]=this.y,t[i+2]=this.z,t}fromBufferAttribute(t,i){return this.x=t.getX(i),this.y=t.getY(i),this.z=t.getZ(i),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=(Math.random()-.5)*2,i=Math.random()*Math.PI*2,r=Math.sqrt(1-t**2);return this.x=r*Math.cos(i),this.y=r*Math.sin(i),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const zd=new te,O_=new Zr;class Dl{constructor(t=new te(1/0,1/0,1/0),i=new te(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=i}set(t,i){return this.min.copy(t),this.max.copy(i),this}setFromArray(t){this.makeEmpty();for(let i=0,r=t.length;i<r;i+=3)this.expandByPoint(ga.fromArray(t,i));return this}setFromBufferAttribute(t){this.makeEmpty();for(let i=0,r=t.count;i<r;i++)this.expandByPoint(ga.fromBufferAttribute(t,i));return this}setFromPoints(t){this.makeEmpty();for(let i=0,r=t.length;i<r;i++)this.expandByPoint(t[i]);return this}setFromCenterAndSize(t,i){const r=ga.copy(i).multiplyScalar(.5);return this.min.copy(t).sub(r),this.max.copy(t).add(r),this}setFromObject(t,i=!1){return this.makeEmpty(),this.expandByObject(t,i)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,i=!1){if(t.updateWorldMatrix(!1,!1),t.boundingBox!==void 0)t.boundingBox===null&&t.computeBoundingBox(),Vs.copy(t.boundingBox),Vs.applyMatrix4(t.matrixWorld),this.union(Vs);else{const l=t.geometry;if(l!==void 0)if(i&&l.attributes!==void 0&&l.attributes.position!==void 0){const c=l.attributes.position;for(let d=0,h=c.count;d<h;d++)ga.fromBufferAttribute(c,d).applyMatrix4(t.matrixWorld),this.expandByPoint(ga)}else l.boundingBox===null&&l.computeBoundingBox(),Vs.copy(l.boundingBox),Vs.applyMatrix4(t.matrixWorld),this.union(Vs)}const r=t.children;for(let l=0,c=r.length;l<c;l++)this.expandByObject(r[l],i);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,i){return i.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,ga),ga.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let i,r;return t.normal.x>0?(i=t.normal.x*this.min.x,r=t.normal.x*this.max.x):(i=t.normal.x*this.max.x,r=t.normal.x*this.min.x),t.normal.y>0?(i+=t.normal.y*this.min.y,r+=t.normal.y*this.max.y):(i+=t.normal.y*this.max.y,r+=t.normal.y*this.min.y),t.normal.z>0?(i+=t.normal.z*this.min.z,r+=t.normal.z*this.max.z):(i+=t.normal.z*this.max.z,r+=t.normal.z*this.min.z),i<=-t.constant&&r>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(hl),ec.subVectors(this.max,hl),js.subVectors(t.a,hl),ks.subVectors(t.b,hl),Xs.subVectors(t.c,hl),ar.subVectors(ks,js),rr.subVectors(Xs,ks),Br.subVectors(js,Xs);let i=[0,-ar.z,ar.y,0,-rr.z,rr.y,0,-Br.z,Br.y,ar.z,0,-ar.x,rr.z,0,-rr.x,Br.z,0,-Br.x,-ar.y,ar.x,0,-rr.y,rr.x,0,-Br.y,Br.x,0];return!Id(i,js,ks,Xs,ec)||(i=[1,0,0,0,1,0,0,0,1],!Id(i,js,ks,Xs,ec))?!1:(tc.crossVectors(ar,rr),i=[tc.x,tc.y,tc.z],Id(i,js,ks,Xs,ec))}clampPoint(t,i){return i.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ga).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ga).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ma[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ma[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ma[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ma[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ma[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ma[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ma[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ma[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ma),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const ma=[new te,new te,new te,new te,new te,new te,new te,new te],ga=new te,Vs=new Dl,js=new te,ks=new te,Xs=new te,ar=new te,rr=new te,Br=new te,hl=new te,ec=new te,tc=new te,Fr=new te;function Id(o,t,i,r,l){for(let c=0,d=o.length-3;c<=d;c+=3){Fr.fromArray(o,c);const h=l.x*Math.abs(Fr.x)+l.y*Math.abs(Fr.y)+l.z*Math.abs(Fr.z),p=t.dot(Fr),v=i.dot(Fr),g=r.dot(Fr);if(Math.max(-Math.max(p,v,g),Math.min(p,v,g))>h)return!1}return!0}const eT=new Dl,dl=new te,Bd=new te;class Ap{constructor(t=new te,i=-1){this.center=t,this.radius=i}set(t,i){return this.center.copy(t),this.radius=i,this}setFromPoints(t,i){const r=this.center;i!==void 0?r.copy(i):eT.setFromPoints(t).getCenter(r);let l=0;for(let c=0,d=t.length;c<d;c++)l=Math.max(l,r.distanceToSquared(t[c]));return this.radius=Math.sqrt(l),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const i=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=i*i}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,i){const r=this.center.distanceToSquared(t);return i.copy(t),r>this.radius*this.radius&&(i.sub(this.center).normalize(),i.multiplyScalar(this.radius).add(this.center)),i}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;dl.subVectors(t,this.center);const i=dl.lengthSq();if(i>this.radius*this.radius){const r=Math.sqrt(i),l=(r-this.radius)*.5;this.center.addScaledVector(dl,l/r),this.radius+=l}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Bd.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(dl.copy(t.center).add(Bd)),this.expandByPoint(dl.copy(t.center).sub(Bd))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const va=new te,Fd=new te,nc=new te,sr=new te,Hd=new te,ic=new te,Gd=new te;class Px{constructor(t=new te,i=new te(0,0,-1)){this.origin=t,this.direction=i}set(t,i){return this.origin.copy(t),this.direction.copy(i),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,i){return i.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,va)),this}closestPointToPoint(t,i){i.subVectors(t,this.origin);const r=i.dot(this.direction);return r<0?i.copy(this.origin):i.copy(this.origin).addScaledVector(this.direction,r)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const i=va.subVectors(t,this.origin).dot(this.direction);return i<0?this.origin.distanceToSquared(t):(va.copy(this.origin).addScaledVector(this.direction,i),va.distanceToSquared(t))}distanceSqToSegment(t,i,r,l){Fd.copy(t).add(i).multiplyScalar(.5),nc.copy(i).sub(t).normalize(),sr.copy(this.origin).sub(Fd);const c=t.distanceTo(i)*.5,d=-this.direction.dot(nc),h=sr.dot(this.direction),p=-sr.dot(nc),v=sr.lengthSq(),g=Math.abs(1-d*d);let m,_,M,b;if(g>0)if(m=d*p-h,_=d*h-p,b=c*g,m>=0)if(_>=-b)if(_<=b){const A=1/g;m*=A,_*=A,M=m*(m+d*_+2*h)+_*(d*m+_+2*p)+v}else _=c,m=Math.max(0,-(d*_+h)),M=-m*m+_*(_+2*p)+v;else _=-c,m=Math.max(0,-(d*_+h)),M=-m*m+_*(_+2*p)+v;else _<=-b?(m=Math.max(0,-(-d*c+h)),_=m>0?-c:Math.min(Math.max(-c,-p),c),M=-m*m+_*(_+2*p)+v):_<=b?(m=0,_=Math.min(Math.max(-c,-p),c),M=_*(_+2*p)+v):(m=Math.max(0,-(d*c+h)),_=m>0?c:Math.min(Math.max(-c,-p),c),M=-m*m+_*(_+2*p)+v);else _=d>0?-c:c,m=Math.max(0,-(d*_+h)),M=-m*m+_*(_+2*p)+v;return r&&r.copy(this.origin).addScaledVector(this.direction,m),l&&l.copy(Fd).addScaledVector(nc,_),M}intersectSphere(t,i){va.subVectors(t.center,this.origin);const r=va.dot(this.direction),l=va.dot(va)-r*r,c=t.radius*t.radius;if(l>c)return null;const d=Math.sqrt(c-l),h=r-d,p=r+d;return p<0?null:h<0?this.at(p,i):this.at(h,i)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const i=t.normal.dot(this.direction);if(i===0)return t.distanceToPoint(this.origin)===0?0:null;const r=-(this.origin.dot(t.normal)+t.constant)/i;return r>=0?r:null}intersectPlane(t,i){const r=this.distanceToPlane(t);return r===null?null:this.at(r,i)}intersectsPlane(t){const i=t.distanceToPoint(this.origin);return i===0||t.normal.dot(this.direction)*i<0}intersectBox(t,i){let r,l,c,d,h,p;const v=1/this.direction.x,g=1/this.direction.y,m=1/this.direction.z,_=this.origin;return v>=0?(r=(t.min.x-_.x)*v,l=(t.max.x-_.x)*v):(r=(t.max.x-_.x)*v,l=(t.min.x-_.x)*v),g>=0?(c=(t.min.y-_.y)*g,d=(t.max.y-_.y)*g):(c=(t.max.y-_.y)*g,d=(t.min.y-_.y)*g),r>d||c>l||((c>r||isNaN(r))&&(r=c),(d<l||isNaN(l))&&(l=d),m>=0?(h=(t.min.z-_.z)*m,p=(t.max.z-_.z)*m):(h=(t.max.z-_.z)*m,p=(t.min.z-_.z)*m),r>p||h>l)||((h>r||r!==r)&&(r=h),(p<l||l!==l)&&(l=p),l<0)?null:this.at(r>=0?r:l,i)}intersectsBox(t){return this.intersectBox(t,va)!==null}intersectTriangle(t,i,r,l,c){Hd.subVectors(i,t),ic.subVectors(r,t),Gd.crossVectors(Hd,ic);let d=this.direction.dot(Gd),h;if(d>0){if(l)return null;h=1}else if(d<0)h=-1,d=-d;else return null;sr.subVectors(this.origin,t);const p=h*this.direction.dot(ic.crossVectors(sr,ic));if(p<0)return null;const v=h*this.direction.dot(Hd.cross(sr));if(v<0||p+v>d)return null;const g=-h*sr.dot(Gd);return g<0?null:this.at(g/d,c)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class ln{constructor(t,i,r,l,c,d,h,p,v,g,m,_,M,b,A,S){ln.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,i,r,l,c,d,h,p,v,g,m,_,M,b,A,S)}set(t,i,r,l,c,d,h,p,v,g,m,_,M,b,A,S){const x=this.elements;return x[0]=t,x[4]=i,x[8]=r,x[12]=l,x[1]=c,x[5]=d,x[9]=h,x[13]=p,x[2]=v,x[6]=g,x[10]=m,x[14]=_,x[3]=M,x[7]=b,x[11]=A,x[15]=S,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new ln().fromArray(this.elements)}copy(t){const i=this.elements,r=t.elements;return i[0]=r[0],i[1]=r[1],i[2]=r[2],i[3]=r[3],i[4]=r[4],i[5]=r[5],i[6]=r[6],i[7]=r[7],i[8]=r[8],i[9]=r[9],i[10]=r[10],i[11]=r[11],i[12]=r[12],i[13]=r[13],i[14]=r[14],i[15]=r[15],this}copyPosition(t){const i=this.elements,r=t.elements;return i[12]=r[12],i[13]=r[13],i[14]=r[14],this}setFromMatrix3(t){const i=t.elements;return this.set(i[0],i[3],i[6],0,i[1],i[4],i[7],0,i[2],i[5],i[8],0,0,0,0,1),this}extractBasis(t,i,r){return t.setFromMatrixColumn(this,0),i.setFromMatrixColumn(this,1),r.setFromMatrixColumn(this,2),this}makeBasis(t,i,r){return this.set(t.x,i.x,r.x,0,t.y,i.y,r.y,0,t.z,i.z,r.z,0,0,0,0,1),this}extractRotation(t){const i=this.elements,r=t.elements,l=1/Ws.setFromMatrixColumn(t,0).length(),c=1/Ws.setFromMatrixColumn(t,1).length(),d=1/Ws.setFromMatrixColumn(t,2).length();return i[0]=r[0]*l,i[1]=r[1]*l,i[2]=r[2]*l,i[3]=0,i[4]=r[4]*c,i[5]=r[5]*c,i[6]=r[6]*c,i[7]=0,i[8]=r[8]*d,i[9]=r[9]*d,i[10]=r[10]*d,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromEuler(t){const i=this.elements,r=t.x,l=t.y,c=t.z,d=Math.cos(r),h=Math.sin(r),p=Math.cos(l),v=Math.sin(l),g=Math.cos(c),m=Math.sin(c);if(t.order==="XYZ"){const _=d*g,M=d*m,b=h*g,A=h*m;i[0]=p*g,i[4]=-p*m,i[8]=v,i[1]=M+b*v,i[5]=_-A*v,i[9]=-h*p,i[2]=A-_*v,i[6]=b+M*v,i[10]=d*p}else if(t.order==="YXZ"){const _=p*g,M=p*m,b=v*g,A=v*m;i[0]=_+A*h,i[4]=b*h-M,i[8]=d*v,i[1]=d*m,i[5]=d*g,i[9]=-h,i[2]=M*h-b,i[6]=A+_*h,i[10]=d*p}else if(t.order==="ZXY"){const _=p*g,M=p*m,b=v*g,A=v*m;i[0]=_-A*h,i[4]=-d*m,i[8]=b+M*h,i[1]=M+b*h,i[5]=d*g,i[9]=A-_*h,i[2]=-d*v,i[6]=h,i[10]=d*p}else if(t.order==="ZYX"){const _=d*g,M=d*m,b=h*g,A=h*m;i[0]=p*g,i[4]=b*v-M,i[8]=_*v+A,i[1]=p*m,i[5]=A*v+_,i[9]=M*v-b,i[2]=-v,i[6]=h*p,i[10]=d*p}else if(t.order==="YZX"){const _=d*p,M=d*v,b=h*p,A=h*v;i[0]=p*g,i[4]=A-_*m,i[8]=b*m+M,i[1]=m,i[5]=d*g,i[9]=-h*g,i[2]=-v*g,i[6]=M*m+b,i[10]=_-A*m}else if(t.order==="XZY"){const _=d*p,M=d*v,b=h*p,A=h*v;i[0]=p*g,i[4]=-m,i[8]=v*g,i[1]=_*m+A,i[5]=d*g,i[9]=M*m-b,i[2]=b*m-M,i[6]=h*g,i[10]=A*m+_}return i[3]=0,i[7]=0,i[11]=0,i[12]=0,i[13]=0,i[14]=0,i[15]=1,this}makeRotationFromQuaternion(t){return this.compose(tT,t,nT)}lookAt(t,i,r){const l=this.elements;return ri.subVectors(t,i),ri.lengthSq()===0&&(ri.z=1),ri.normalize(),or.crossVectors(r,ri),or.lengthSq()===0&&(Math.abs(r.z)===1?ri.x+=1e-4:ri.z+=1e-4,ri.normalize(),or.crossVectors(r,ri)),or.normalize(),ac.crossVectors(ri,or),l[0]=or.x,l[4]=ac.x,l[8]=ri.x,l[1]=or.y,l[5]=ac.y,l[9]=ri.y,l[2]=or.z,l[6]=ac.z,l[10]=ri.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,i){const r=t.elements,l=i.elements,c=this.elements,d=r[0],h=r[4],p=r[8],v=r[12],g=r[1],m=r[5],_=r[9],M=r[13],b=r[2],A=r[6],S=r[10],x=r[14],z=r[3],D=r[7],O=r[11],B=r[15],H=l[0],C=l[4],J=l[8],R=l[12],N=l[1],he=l[5],oe=l[9],W=l[13],ie=l[2],$=l[6],X=l[10],Y=l[14],ee=l[3],xe=l[7],fe=l[11],re=l[15];return c[0]=d*H+h*N+p*ie+v*ee,c[4]=d*C+h*he+p*$+v*xe,c[8]=d*J+h*oe+p*X+v*fe,c[12]=d*R+h*W+p*Y+v*re,c[1]=g*H+m*N+_*ie+M*ee,c[5]=g*C+m*he+_*$+M*xe,c[9]=g*J+m*oe+_*X+M*fe,c[13]=g*R+m*W+_*Y+M*re,c[2]=b*H+A*N+S*ie+x*ee,c[6]=b*C+A*he+S*$+x*xe,c[10]=b*J+A*oe+S*X+x*fe,c[14]=b*R+A*W+S*Y+x*re,c[3]=z*H+D*N+O*ie+B*ee,c[7]=z*C+D*he+O*$+B*xe,c[11]=z*J+D*oe+O*X+B*fe,c[15]=z*R+D*W+O*Y+B*re,this}multiplyScalar(t){const i=this.elements;return i[0]*=t,i[4]*=t,i[8]*=t,i[12]*=t,i[1]*=t,i[5]*=t,i[9]*=t,i[13]*=t,i[2]*=t,i[6]*=t,i[10]*=t,i[14]*=t,i[3]*=t,i[7]*=t,i[11]*=t,i[15]*=t,this}determinant(){const t=this.elements,i=t[0],r=t[4],l=t[8],c=t[12],d=t[1],h=t[5],p=t[9],v=t[13],g=t[2],m=t[6],_=t[10],M=t[14],b=t[3],A=t[7],S=t[11],x=t[15];return b*(+c*p*m-l*v*m-c*h*_+r*v*_+l*h*M-r*p*M)+A*(+i*p*M-i*v*_+c*d*_-l*d*M+l*v*g-c*p*g)+S*(+i*v*m-i*h*M-c*d*m+r*d*M+c*h*g-r*v*g)+x*(-l*h*g-i*p*m+i*h*_+l*d*m-r*d*_+r*p*g)}transpose(){const t=this.elements;let i;return i=t[1],t[1]=t[4],t[4]=i,i=t[2],t[2]=t[8],t[8]=i,i=t[6],t[6]=t[9],t[9]=i,i=t[3],t[3]=t[12],t[12]=i,i=t[7],t[7]=t[13],t[13]=i,i=t[11],t[11]=t[14],t[14]=i,this}setPosition(t,i,r){const l=this.elements;return t.isVector3?(l[12]=t.x,l[13]=t.y,l[14]=t.z):(l[12]=t,l[13]=i,l[14]=r),this}invert(){const t=this.elements,i=t[0],r=t[1],l=t[2],c=t[3],d=t[4],h=t[5],p=t[6],v=t[7],g=t[8],m=t[9],_=t[10],M=t[11],b=t[12],A=t[13],S=t[14],x=t[15],z=m*S*v-A*_*v+A*p*M-h*S*M-m*p*x+h*_*x,D=b*_*v-g*S*v-b*p*M+d*S*M+g*p*x-d*_*x,O=g*A*v-b*m*v+b*h*M-d*A*M-g*h*x+d*m*x,B=b*m*p-g*A*p-b*h*_+d*A*_+g*h*S-d*m*S,H=i*z+r*D+l*O+c*B;if(H===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const C=1/H;return t[0]=z*C,t[1]=(A*_*c-m*S*c-A*l*M+r*S*M+m*l*x-r*_*x)*C,t[2]=(h*S*c-A*p*c+A*l*v-r*S*v-h*l*x+r*p*x)*C,t[3]=(m*p*c-h*_*c-m*l*v+r*_*v+h*l*M-r*p*M)*C,t[4]=D*C,t[5]=(g*S*c-b*_*c+b*l*M-i*S*M-g*l*x+i*_*x)*C,t[6]=(b*p*c-d*S*c-b*l*v+i*S*v+d*l*x-i*p*x)*C,t[7]=(d*_*c-g*p*c+g*l*v-i*_*v-d*l*M+i*p*M)*C,t[8]=O*C,t[9]=(b*m*c-g*A*c-b*r*M+i*A*M+g*r*x-i*m*x)*C,t[10]=(d*A*c-b*h*c+b*r*v-i*A*v-d*r*x+i*h*x)*C,t[11]=(g*h*c-d*m*c-g*r*v+i*m*v+d*r*M-i*h*M)*C,t[12]=B*C,t[13]=(g*A*l-b*m*l+b*r*_-i*A*_-g*r*S+i*m*S)*C,t[14]=(b*h*l-d*A*l-b*r*p+i*A*p+d*r*S-i*h*S)*C,t[15]=(d*m*l-g*h*l+g*r*p-i*m*p-d*r*_+i*h*_)*C,this}scale(t){const i=this.elements,r=t.x,l=t.y,c=t.z;return i[0]*=r,i[4]*=l,i[8]*=c,i[1]*=r,i[5]*=l,i[9]*=c,i[2]*=r,i[6]*=l,i[10]*=c,i[3]*=r,i[7]*=l,i[11]*=c,this}getMaxScaleOnAxis(){const t=this.elements,i=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],r=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],l=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(i,r,l))}makeTranslation(t,i,r){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,i,0,0,1,r,0,0,0,1),this}makeRotationX(t){const i=Math.cos(t),r=Math.sin(t);return this.set(1,0,0,0,0,i,-r,0,0,r,i,0,0,0,0,1),this}makeRotationY(t){const i=Math.cos(t),r=Math.sin(t);return this.set(i,0,r,0,0,1,0,0,-r,0,i,0,0,0,0,1),this}makeRotationZ(t){const i=Math.cos(t),r=Math.sin(t);return this.set(i,-r,0,0,r,i,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,i){const r=Math.cos(i),l=Math.sin(i),c=1-r,d=t.x,h=t.y,p=t.z,v=c*d,g=c*h;return this.set(v*d+r,v*h-l*p,v*p+l*h,0,v*h+l*p,g*h+r,g*p-l*d,0,v*p-l*h,g*p+l*d,c*p*p+r,0,0,0,0,1),this}makeScale(t,i,r){return this.set(t,0,0,0,0,i,0,0,0,0,r,0,0,0,0,1),this}makeShear(t,i,r,l,c,d){return this.set(1,r,c,0,t,1,d,0,i,l,1,0,0,0,0,1),this}compose(t,i,r){const l=this.elements,c=i._x,d=i._y,h=i._z,p=i._w,v=c+c,g=d+d,m=h+h,_=c*v,M=c*g,b=c*m,A=d*g,S=d*m,x=h*m,z=p*v,D=p*g,O=p*m,B=r.x,H=r.y,C=r.z;return l[0]=(1-(A+x))*B,l[1]=(M+O)*B,l[2]=(b-D)*B,l[3]=0,l[4]=(M-O)*H,l[5]=(1-(_+x))*H,l[6]=(S+z)*H,l[7]=0,l[8]=(b+D)*C,l[9]=(S-z)*C,l[10]=(1-(_+A))*C,l[11]=0,l[12]=t.x,l[13]=t.y,l[14]=t.z,l[15]=1,this}decompose(t,i,r){const l=this.elements;let c=Ws.set(l[0],l[1],l[2]).length();const d=Ws.set(l[4],l[5],l[6]).length(),h=Ws.set(l[8],l[9],l[10]).length();this.determinant()<0&&(c=-c),t.x=l[12],t.y=l[13],t.z=l[14],Ci.copy(this);const v=1/c,g=1/d,m=1/h;return Ci.elements[0]*=v,Ci.elements[1]*=v,Ci.elements[2]*=v,Ci.elements[4]*=g,Ci.elements[5]*=g,Ci.elements[6]*=g,Ci.elements[8]*=m,Ci.elements[9]*=m,Ci.elements[10]*=m,i.setFromRotationMatrix(Ci),r.x=c,r.y=d,r.z=h,this}makePerspective(t,i,r,l,c,d,h=ba){const p=this.elements,v=2*c/(i-t),g=2*c/(r-l),m=(i+t)/(i-t),_=(r+l)/(r-l);let M,b;if(h===ba)M=-(d+c)/(d-c),b=-2*d*c/(d-c);else if(h===Pc)M=-d/(d-c),b=-d*c/(d-c);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+h);return p[0]=v,p[4]=0,p[8]=m,p[12]=0,p[1]=0,p[5]=g,p[9]=_,p[13]=0,p[2]=0,p[6]=0,p[10]=M,p[14]=b,p[3]=0,p[7]=0,p[11]=-1,p[15]=0,this}makeOrthographic(t,i,r,l,c,d,h=ba){const p=this.elements,v=1/(i-t),g=1/(r-l),m=1/(d-c),_=(i+t)*v,M=(r+l)*g;let b,A;if(h===ba)b=(d+c)*m,A=-2*m;else if(h===Pc)b=c*m,A=-1*m;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+h);return p[0]=2*v,p[4]=0,p[8]=0,p[12]=-_,p[1]=0,p[5]=2*g,p[9]=0,p[13]=-M,p[2]=0,p[6]=0,p[10]=A,p[14]=-b,p[3]=0,p[7]=0,p[11]=0,p[15]=1,this}equals(t){const i=this.elements,r=t.elements;for(let l=0;l<16;l++)if(i[l]!==r[l])return!1;return!0}fromArray(t,i=0){for(let r=0;r<16;r++)this.elements[r]=t[r+i];return this}toArray(t=[],i=0){const r=this.elements;return t[i]=r[0],t[i+1]=r[1],t[i+2]=r[2],t[i+3]=r[3],t[i+4]=r[4],t[i+5]=r[5],t[i+6]=r[6],t[i+7]=r[7],t[i+8]=r[8],t[i+9]=r[9],t[i+10]=r[10],t[i+11]=r[11],t[i+12]=r[12],t[i+13]=r[13],t[i+14]=r[14],t[i+15]=r[15],t}}const Ws=new te,Ci=new ln,tT=new te(0,0,0),nT=new te(1,1,1),or=new te,ac=new te,ri=new te,P_=new ln,z_=new Zr;class Gc{constructor(t=0,i=0,r=0,l=Gc.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=i,this._z=r,this._order=l}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,i,r,l=this._order){return this._x=t,this._y=i,this._z=r,this._order=l,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,i=this._order,r=!0){const l=t.elements,c=l[0],d=l[4],h=l[8],p=l[1],v=l[5],g=l[9],m=l[2],_=l[6],M=l[10];switch(i){case"XYZ":this._y=Math.asin(jn(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(-g,M),this._z=Math.atan2(-d,c)):(this._x=Math.atan2(_,v),this._z=0);break;case"YXZ":this._x=Math.asin(-jn(g,-1,1)),Math.abs(g)<.9999999?(this._y=Math.atan2(h,M),this._z=Math.atan2(p,v)):(this._y=Math.atan2(-m,c),this._z=0);break;case"ZXY":this._x=Math.asin(jn(_,-1,1)),Math.abs(_)<.9999999?(this._y=Math.atan2(-m,M),this._z=Math.atan2(-d,v)):(this._y=0,this._z=Math.atan2(p,c));break;case"ZYX":this._y=Math.asin(-jn(m,-1,1)),Math.abs(m)<.9999999?(this._x=Math.atan2(_,M),this._z=Math.atan2(p,c)):(this._x=0,this._z=Math.atan2(-d,v));break;case"YZX":this._z=Math.asin(jn(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(-g,v),this._y=Math.atan2(-m,c)):(this._x=0,this._y=Math.atan2(h,M));break;case"XZY":this._z=Math.asin(-jn(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(_,v),this._y=Math.atan2(h,c)):(this._x=Math.atan2(-g,M),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+i)}return this._order=i,r===!0&&this._onChangeCallback(),this}setFromQuaternion(t,i,r){return P_.makeRotationFromQuaternion(t),this.setFromRotationMatrix(P_,i,r)}setFromVector3(t,i=this._order){return this.set(t.x,t.y,t.z,i)}reorder(t){return z_.setFromEuler(this),this.setFromQuaternion(z_,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],i=0){return t[i]=this._x,t[i+1]=this._y,t[i+2]=this._z,t[i+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Gc.DEFAULT_ORDER="XYZ";class zx{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let iT=0;const I_=new te,qs=new Zr,_a=new ln,rc=new te,pl=new te,aT=new te,rT=new Zr,B_=new te(1,0,0),F_=new te(0,1,0),H_=new te(0,0,1),sT={type:"added"},oT={type:"removed"};class Pn extends Qr{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:iT++}),this.uuid=hr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=Pn.DEFAULT_UP.clone();const t=new te,i=new Gc,r=new Zr,l=new te(1,1,1);function c(){r.setFromEuler(i,!1)}function d(){i.setFromQuaternion(r,void 0,!1)}i._onChange(c),r._onChange(d),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:i},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:l},modelViewMatrix:{value:new ln},normalMatrix:{value:new gt}}),this.matrix=new ln,this.matrixWorld=new ln,this.matrixAutoUpdate=Pn.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.matrixWorldAutoUpdate=Pn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.layers=new zx,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,i){this.quaternion.setFromAxisAngle(t,i)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,i){return qs.setFromAxisAngle(t,i),this.quaternion.multiply(qs),this}rotateOnWorldAxis(t,i){return qs.setFromAxisAngle(t,i),this.quaternion.premultiply(qs),this}rotateX(t){return this.rotateOnAxis(B_,t)}rotateY(t){return this.rotateOnAxis(F_,t)}rotateZ(t){return this.rotateOnAxis(H_,t)}translateOnAxis(t,i){return I_.copy(t).applyQuaternion(this.quaternion),this.position.add(I_.multiplyScalar(i)),this}translateX(t){return this.translateOnAxis(B_,t)}translateY(t){return this.translateOnAxis(F_,t)}translateZ(t){return this.translateOnAxis(H_,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(_a.copy(this.matrixWorld).invert())}lookAt(t,i,r){t.isVector3?rc.copy(t):rc.set(t,i,r);const l=this.parent;this.updateWorldMatrix(!0,!1),pl.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?_a.lookAt(pl,rc,this.up):_a.lookAt(rc,pl,this.up),this.quaternion.setFromRotationMatrix(_a),l&&(_a.extractRotation(l.matrixWorld),qs.setFromRotationMatrix(_a),this.quaternion.premultiply(qs.invert()))}add(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.add(arguments[i]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(sT)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let r=0;r<arguments.length;r++)this.remove(arguments[r]);return this}const i=this.children.indexOf(t);return i!==-1&&(t.parent=null,this.children.splice(i,1),t.dispatchEvent(oT)),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),_a.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),_a.multiply(t.parent.matrixWorld)),t.applyMatrix4(_a),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,i){if(this[t]===i)return this;for(let r=0,l=this.children.length;r<l;r++){const d=this.children[r].getObjectByProperty(t,i);if(d!==void 0)return d}}getObjectsByProperty(t,i){let r=[];this[t]===i&&r.push(this);for(let l=0,c=this.children.length;l<c;l++){const d=this.children[l].getObjectsByProperty(t,i);d.length>0&&(r=r.concat(d))}return r}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pl,t,aT),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(pl,rT,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return t.set(i[8],i[9],i[10]).normalize()}raycast(){}traverse(t){t(this);const i=this.children;for(let r=0,l=i.length;r<l;r++)i[r].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const i=this.children;for(let r=0,l=i.length;r<l;r++)i[r].traverseVisible(t)}traverseAncestors(t){const i=this.parent;i!==null&&(t(i),i.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);const i=this.children;for(let r=0,l=i.length;r<l;r++){const c=i[r];(c.matrixWorldAutoUpdate===!0||t===!0)&&c.updateMatrixWorld(t)}}updateWorldMatrix(t,i){const r=this.parent;if(t===!0&&r!==null&&r.matrixWorldAutoUpdate===!0&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),i===!0){const l=this.children;for(let c=0,d=l.length;c<d;c++){const h=l[c];h.matrixWorldAutoUpdate===!0&&h.updateWorldMatrix(!1,!0)}}}toJSON(t){const i=t===void 0||typeof t=="string",r={};i&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},r.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const l={};l.uuid=this.uuid,l.type=this.type,this.name!==""&&(l.name=this.name),this.castShadow===!0&&(l.castShadow=!0),this.receiveShadow===!0&&(l.receiveShadow=!0),this.visible===!1&&(l.visible=!1),this.frustumCulled===!1&&(l.frustumCulled=!1),this.renderOrder!==0&&(l.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(l.userData=this.userData),l.layers=this.layers.mask,l.matrix=this.matrix.toArray(),l.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(l.matrixAutoUpdate=!1),this.isInstancedMesh&&(l.type="InstancedMesh",l.count=this.count,l.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(l.instanceColor=this.instanceColor.toJSON()));function c(h,p){return h[p.uuid]===void 0&&(h[p.uuid]=p.toJSON(t)),p.uuid}if(this.isScene)this.background&&(this.background.isColor?l.background=this.background.toJSON():this.background.isTexture&&(l.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(l.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){l.geometry=c(t.geometries,this.geometry);const h=this.geometry.parameters;if(h!==void 0&&h.shapes!==void 0){const p=h.shapes;if(Array.isArray(p))for(let v=0,g=p.length;v<g;v++){const m=p[v];c(t.shapes,m)}else c(t.shapes,p)}}if(this.isSkinnedMesh&&(l.bindMode=this.bindMode,l.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(c(t.skeletons,this.skeleton),l.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const h=[];for(let p=0,v=this.material.length;p<v;p++)h.push(c(t.materials,this.material[p]));l.material=h}else l.material=c(t.materials,this.material);if(this.children.length>0){l.children=[];for(let h=0;h<this.children.length;h++)l.children.push(this.children[h].toJSON(t).object)}if(this.animations.length>0){l.animations=[];for(let h=0;h<this.animations.length;h++){const p=this.animations[h];l.animations.push(c(t.animations,p))}}if(i){const h=d(t.geometries),p=d(t.materials),v=d(t.textures),g=d(t.images),m=d(t.shapes),_=d(t.skeletons),M=d(t.animations),b=d(t.nodes);h.length>0&&(r.geometries=h),p.length>0&&(r.materials=p),v.length>0&&(r.textures=v),g.length>0&&(r.images=g),m.length>0&&(r.shapes=m),_.length>0&&(r.skeletons=_),M.length>0&&(r.animations=M),b.length>0&&(r.nodes=b)}return r.object=l,r;function d(h){const p=[];for(const v in h){const g=h[v];delete g.metadata,p.push(g)}return p}}clone(t){return new this.constructor().copy(this,t)}copy(t,i=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),i===!0)for(let r=0;r<t.children.length;r++){const l=t.children[r];this.add(l.clone())}return this}}Pn.DEFAULT_UP=new te(0,1,0);Pn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Pn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Di=new te,ya=new te,Vd=new te,xa=new te,Ys=new te,Zs=new te,G_=new te,jd=new te,kd=new te,Xd=new te;let sc=!1;class Si{constructor(t=new te,i=new te,r=new te){this.a=t,this.b=i,this.c=r}static getNormal(t,i,r,l){l.subVectors(r,i),Di.subVectors(t,i),l.cross(Di);const c=l.lengthSq();return c>0?l.multiplyScalar(1/Math.sqrt(c)):l.set(0,0,0)}static getBarycoord(t,i,r,l,c){Di.subVectors(l,i),ya.subVectors(r,i),Vd.subVectors(t,i);const d=Di.dot(Di),h=Di.dot(ya),p=Di.dot(Vd),v=ya.dot(ya),g=ya.dot(Vd),m=d*v-h*h;if(m===0)return c.set(-2,-1,-1);const _=1/m,M=(v*p-h*g)*_,b=(d*g-h*p)*_;return c.set(1-M-b,b,M)}static containsPoint(t,i,r,l){return this.getBarycoord(t,i,r,l,xa),xa.x>=0&&xa.y>=0&&xa.x+xa.y<=1}static getUV(t,i,r,l,c,d,h,p){return sc===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),sc=!0),this.getInterpolation(t,i,r,l,c,d,h,p)}static getInterpolation(t,i,r,l,c,d,h,p){return this.getBarycoord(t,i,r,l,xa),p.setScalar(0),p.addScaledVector(c,xa.x),p.addScaledVector(d,xa.y),p.addScaledVector(h,xa.z),p}static isFrontFacing(t,i,r,l){return Di.subVectors(r,i),ya.subVectors(t,i),Di.cross(ya).dot(l)<0}set(t,i,r){return this.a.copy(t),this.b.copy(i),this.c.copy(r),this}setFromPointsAndIndices(t,i,r,l){return this.a.copy(t[i]),this.b.copy(t[r]),this.c.copy(t[l]),this}setFromAttributeAndIndices(t,i,r,l){return this.a.fromBufferAttribute(t,i),this.b.fromBufferAttribute(t,r),this.c.fromBufferAttribute(t,l),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Di.subVectors(this.c,this.b),ya.subVectors(this.a,this.b),Di.cross(ya).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Si.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,i){return Si.getBarycoord(t,this.a,this.b,this.c,i)}getUV(t,i,r,l,c){return sc===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),sc=!0),Si.getInterpolation(t,this.a,this.b,this.c,i,r,l,c)}getInterpolation(t,i,r,l,c){return Si.getInterpolation(t,this.a,this.b,this.c,i,r,l,c)}containsPoint(t){return Si.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Si.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,i){const r=this.a,l=this.b,c=this.c;let d,h;Ys.subVectors(l,r),Zs.subVectors(c,r),jd.subVectors(t,r);const p=Ys.dot(jd),v=Zs.dot(jd);if(p<=0&&v<=0)return i.copy(r);kd.subVectors(t,l);const g=Ys.dot(kd),m=Zs.dot(kd);if(g>=0&&m<=g)return i.copy(l);const _=p*m-g*v;if(_<=0&&p>=0&&g<=0)return d=p/(p-g),i.copy(r).addScaledVector(Ys,d);Xd.subVectors(t,c);const M=Ys.dot(Xd),b=Zs.dot(Xd);if(b>=0&&M<=b)return i.copy(c);const A=M*v-p*b;if(A<=0&&v>=0&&b<=0)return h=v/(v-b),i.copy(r).addScaledVector(Zs,h);const S=g*b-M*m;if(S<=0&&m-g>=0&&M-b>=0)return G_.subVectors(c,l),h=(m-g)/(m-g+(M-b)),i.copy(l).addScaledVector(G_,h);const x=1/(S+A+_);return d=A*x,h=_*x,i.copy(r).addScaledVector(Ys,d).addScaledVector(Zs,h)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}let lT=0;class _o extends Qr{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:lT++}),this.uuid=hr(),this.name="",this.type="Material",this.blending=co,this.side=Qi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=yx,this.blendDst=xx,this.blendEquation=oo,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.depthFunc=up,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=U1,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ld,this.stencilZFail=Ld,this.stencilZPass=Ld,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const i in t){const r=t[i];if(r===void 0){console.warn(`THREE.Material: parameter '${i}' has value of undefined.`);continue}const l=this[i];if(l===void 0){console.warn(`THREE.Material: '${i}' is not a property of THREE.${this.type}.`);continue}l&&l.isColor?l.set(r):l&&l.isVector3&&r&&r.isVector3?l.copy(r):this[i]=r}}toJSON(t){const i=t===void 0||typeof t=="string";i&&(t={textures:{},images:{}});const r={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.color&&this.color.isColor&&(r.color=this.color.getHex()),this.roughness!==void 0&&(r.roughness=this.roughness),this.metalness!==void 0&&(r.metalness=this.metalness),this.sheen!==void 0&&(r.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(r.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(r.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(r.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(r.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(r.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(r.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(r.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(r.shininess=this.shininess),this.clearcoat!==void 0&&(r.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(r.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(r.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(r.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(r.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,r.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(r.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(r.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(r.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(r.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(r.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(r.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(r.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(r.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(r.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(r.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(r.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(r.lightMap=this.lightMap.toJSON(t).uuid,r.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(r.aoMap=this.aoMap.toJSON(t).uuid,r.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(r.bumpMap=this.bumpMap.toJSON(t).uuid,r.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(r.normalMap=this.normalMap.toJSON(t).uuid,r.normalMapType=this.normalMapType,r.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(r.displacementMap=this.displacementMap.toJSON(t).uuid,r.displacementScale=this.displacementScale,r.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(r.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(r.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(r.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(r.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(r.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(r.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(r.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(r.combine=this.combine)),this.envMapIntensity!==void 0&&(r.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(r.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(r.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(r.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(r.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(r.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(r.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(r.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(r.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(r.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(r.size=this.size),this.shadowSide!==null&&(r.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(r.sizeAttenuation=this.sizeAttenuation),this.blending!==co&&(r.blending=this.blending),this.side!==Qi&&(r.side=this.side),this.vertexColors&&(r.vertexColors=!0),this.opacity<1&&(r.opacity=this.opacity),this.transparent===!0&&(r.transparent=this.transparent),r.depthFunc=this.depthFunc,r.depthTest=this.depthTest,r.depthWrite=this.depthWrite,r.colorWrite=this.colorWrite,r.stencilWrite=this.stencilWrite,r.stencilWriteMask=this.stencilWriteMask,r.stencilFunc=this.stencilFunc,r.stencilRef=this.stencilRef,r.stencilFuncMask=this.stencilFuncMask,r.stencilFail=this.stencilFail,r.stencilZFail=this.stencilZFail,r.stencilZPass=this.stencilZPass,this.rotation!==void 0&&this.rotation!==0&&(r.rotation=this.rotation),this.polygonOffset===!0&&(r.polygonOffset=!0),this.polygonOffsetFactor!==0&&(r.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(r.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(r.linewidth=this.linewidth),this.dashSize!==void 0&&(r.dashSize=this.dashSize),this.gapSize!==void 0&&(r.gapSize=this.gapSize),this.scale!==void 0&&(r.scale=this.scale),this.dithering===!0&&(r.dithering=!0),this.alphaTest>0&&(r.alphaTest=this.alphaTest),this.alphaHash===!0&&(r.alphaHash=this.alphaHash),this.alphaToCoverage===!0&&(r.alphaToCoverage=this.alphaToCoverage),this.premultipliedAlpha===!0&&(r.premultipliedAlpha=this.premultipliedAlpha),this.forceSinglePass===!0&&(r.forceSinglePass=this.forceSinglePass),this.wireframe===!0&&(r.wireframe=this.wireframe),this.wireframeLinewidth>1&&(r.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(r.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(r.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(r.flatShading=this.flatShading),this.visible===!1&&(r.visible=!1),this.toneMapped===!1&&(r.toneMapped=!1),this.fog===!1&&(r.fog=!1),Object.keys(this.userData).length>0&&(r.userData=this.userData);function l(c){const d=[];for(const h in c){const p=c[h];delete p.metadata,d.push(p)}return d}if(i){const c=l(t.textures),d=l(t.images);c.length>0&&(r.textures=c),d.length>0&&(r.images=d)}return r}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const i=t.clippingPlanes;let r=null;if(i!==null){const l=i.length;r=new Array(l);for(let c=0;c!==l;++c)r[c]=i[c].clone()}return this.clippingPlanes=r,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}const Ix={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Li={h:0,s:0,l:0},oc={h:0,s:0,l:0};function Wd(o,t,i){return i<0&&(i+=1),i>1&&(i-=1),i<1/6?o+(t-o)*6*i:i<1/2?t:i<2/3?o+(t-o)*6*(2/3-i):o}class Tt{constructor(t,i,r){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,i,r)}set(t,i,r){if(i===void 0&&r===void 0){const l=t;l&&l.isColor?this.copy(l):typeof l=="number"?this.setHex(l):typeof l=="string"&&this.setStyle(l)}else this.setRGB(t,i,r);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,i=Zt){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,yi.toWorkingColorSpace(this,i),this}setRGB(t,i,r,l=yi.workingColorSpace){return this.r=t,this.g=i,this.b=r,yi.toWorkingColorSpace(this,l),this}setHSL(t,i,r,l=yi.workingColorSpace){if(t=G1(t,1),i=jn(i,0,1),r=jn(r,0,1),i===0)this.r=this.g=this.b=r;else{const c=r<=.5?r*(1+i):r+i-r*i,d=2*r-c;this.r=Wd(d,c,t+1/3),this.g=Wd(d,c,t),this.b=Wd(d,c,t-1/3)}return yi.toWorkingColorSpace(this,l),this}setStyle(t,i=Zt){function r(c){c!==void 0&&parseFloat(c)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let l;if(l=/^(\w+)\(([^\)]*)\)/.exec(t)){let c;const d=l[1],h=l[2];switch(d){case"rgb":case"rgba":if(c=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(h))return r(c[4]),this.setRGB(Math.min(255,parseInt(c[1],10))/255,Math.min(255,parseInt(c[2],10))/255,Math.min(255,parseInt(c[3],10))/255,i);if(c=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(h))return r(c[4]),this.setRGB(Math.min(100,parseInt(c[1],10))/100,Math.min(100,parseInt(c[2],10))/100,Math.min(100,parseInt(c[3],10))/100,i);break;case"hsl":case"hsla":if(c=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(h))return r(c[4]),this.setHSL(parseFloat(c[1])/360,parseFloat(c[2])/100,parseFloat(c[3])/100,i);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(l=/^\#([A-Fa-f\d]+)$/.exec(t)){const c=l[1],d=c.length;if(d===3)return this.setRGB(parseInt(c.charAt(0),16)/15,parseInt(c.charAt(1),16)/15,parseInt(c.charAt(2),16)/15,i);if(d===6)return this.setHex(parseInt(c,16),i);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,i);return this}setColorName(t,i=Zt){const r=Ix[t.toLowerCase()];return r!==void 0?this.setHex(r,i):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=fo(t.r),this.g=fo(t.g),this.b=fo(t.b),this}copyLinearToSRGB(t){return this.r=Od(t.r),this.g=Od(t.g),this.b=Od(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Zt){return yi.fromWorkingColorSpace(Nn.copy(this),t),Math.round(jn(Nn.r*255,0,255))*65536+Math.round(jn(Nn.g*255,0,255))*256+Math.round(jn(Nn.b*255,0,255))}getHexString(t=Zt){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,i=yi.workingColorSpace){yi.fromWorkingColorSpace(Nn.copy(this),i);const r=Nn.r,l=Nn.g,c=Nn.b,d=Math.max(r,l,c),h=Math.min(r,l,c);let p,v;const g=(h+d)/2;if(h===d)p=0,v=0;else{const m=d-h;switch(v=g<=.5?m/(d+h):m/(2-d-h),d){case r:p=(l-c)/m+(l<c?6:0);break;case l:p=(c-r)/m+2;break;case c:p=(r-l)/m+4;break}p/=6}return t.h=p,t.s=v,t.l=g,t}getRGB(t,i=yi.workingColorSpace){return yi.fromWorkingColorSpace(Nn.copy(this),i),t.r=Nn.r,t.g=Nn.g,t.b=Nn.b,t}getStyle(t=Zt){yi.fromWorkingColorSpace(Nn.copy(this),t);const i=Nn.r,r=Nn.g,l=Nn.b;return t!==Zt?`color(${t} ${i.toFixed(3)} ${r.toFixed(3)} ${l.toFixed(3)})`:`rgb(${Math.round(i*255)},${Math.round(r*255)},${Math.round(l*255)})`}offsetHSL(t,i,r){return this.getHSL(Li),Li.h+=t,Li.s+=i,Li.l+=r,this.setHSL(Li.h,Li.s,Li.l),this}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,i){return this.r=t.r+i.r,this.g=t.g+i.g,this.b=t.b+i.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,i){return this.r+=(t.r-this.r)*i,this.g+=(t.g-this.g)*i,this.b+=(t.b-this.b)*i,this}lerpColors(t,i,r){return this.r=t.r+(i.r-t.r)*r,this.g=t.g+(i.g-t.g)*r,this.b=t.b+(i.b-t.b)*r,this}lerpHSL(t,i){this.getHSL(Li),t.getHSL(oc);const r=Ud(Li.h,oc.h,i),l=Ud(Li.s,oc.s,i),c=Ud(Li.l,oc.l,i);return this.setHSL(r,l,c),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const i=this.r,r=this.g,l=this.b,c=t.elements;return this.r=c[0]*i+c[3]*r+c[6]*l,this.g=c[1]*i+c[4]*r+c[7]*l,this.b=c[2]*i+c[5]*r+c[8]*l,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,i=0){return this.r=t[i],this.g=t[i+1],this.b=t[i+2],this}toArray(t=[],i=0){return t[i]=this.r,t[i+1]=this.g,t[i+2]=this.b,t}fromBufferAttribute(t,i){return this.r=t.getX(i),this.g=t.getY(i),this.b=t.getZ(i),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Nn=new Tt;Tt.NAMES=Ix;class Bx extends _o{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Tt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Sx,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const pn=new te,lc=new Qe;class Oi{constructor(t,i,r=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=i,this.count=t!==void 0?t.length/i:0,this.normalized=r,this.usage=dp,this.updateRange={offset:0,count:-1},this.gpuType=Ea,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,i,r){t*=this.itemSize,r*=i.itemSize;for(let l=0,c=this.itemSize;l<c;l++)this.array[t+l]=i.array[r+l];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let i=0,r=this.count;i<r;i++)lc.fromBufferAttribute(this,i),lc.applyMatrix3(t),this.setXY(i,lc.x,lc.y);else if(this.itemSize===3)for(let i=0,r=this.count;i<r;i++)pn.fromBufferAttribute(this,i),pn.applyMatrix3(t),this.setXYZ(i,pn.x,pn.y,pn.z);return this}applyMatrix4(t){for(let i=0,r=this.count;i<r;i++)pn.fromBufferAttribute(this,i),pn.applyMatrix4(t),this.setXYZ(i,pn.x,pn.y,pn.z);return this}applyNormalMatrix(t){for(let i=0,r=this.count;i<r;i++)pn.fromBufferAttribute(this,i),pn.applyNormalMatrix(t),this.setXYZ(i,pn.x,pn.y,pn.z);return this}transformDirection(t){for(let i=0,r=this.count;i<r;i++)pn.fromBufferAttribute(this,i),pn.transformDirection(t),this.setXYZ(i,pn.x,pn.y,pn.z);return this}set(t,i=0){return this.array.set(t,i),this}getComponent(t,i){let r=this.array[t*this.itemSize+i];return this.normalized&&(r=Ma(r,this.array)),r}setComponent(t,i,r){return this.normalized&&(r=Ht(r,this.array)),this.array[t*this.itemSize+i]=r,this}getX(t){let i=this.array[t*this.itemSize];return this.normalized&&(i=Ma(i,this.array)),i}setX(t,i){return this.normalized&&(i=Ht(i,this.array)),this.array[t*this.itemSize]=i,this}getY(t){let i=this.array[t*this.itemSize+1];return this.normalized&&(i=Ma(i,this.array)),i}setY(t,i){return this.normalized&&(i=Ht(i,this.array)),this.array[t*this.itemSize+1]=i,this}getZ(t){let i=this.array[t*this.itemSize+2];return this.normalized&&(i=Ma(i,this.array)),i}setZ(t,i){return this.normalized&&(i=Ht(i,this.array)),this.array[t*this.itemSize+2]=i,this}getW(t){let i=this.array[t*this.itemSize+3];return this.normalized&&(i=Ma(i,this.array)),i}setW(t,i){return this.normalized&&(i=Ht(i,this.array)),this.array[t*this.itemSize+3]=i,this}setXY(t,i,r){return t*=this.itemSize,this.normalized&&(i=Ht(i,this.array),r=Ht(r,this.array)),this.array[t+0]=i,this.array[t+1]=r,this}setXYZ(t,i,r,l){return t*=this.itemSize,this.normalized&&(i=Ht(i,this.array),r=Ht(r,this.array),l=Ht(l,this.array)),this.array[t+0]=i,this.array[t+1]=r,this.array[t+2]=l,this}setXYZW(t,i,r,l,c){return t*=this.itemSize,this.normalized&&(i=Ht(i,this.array),r=Ht(r,this.array),l=Ht(l,this.array),c=Ht(c,this.array)),this.array[t+0]=i,this.array[t+1]=r,this.array[t+2]=l,this.array[t+3]=c,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==dp&&(t.usage=this.usage),(this.updateRange.offset!==0||this.updateRange.count!==-1)&&(t.updateRange=this.updateRange),t}}class Fx extends Oi{constructor(t,i,r){super(new Uint16Array(t),i,r)}}class Hx extends Oi{constructor(t,i,r){super(new Uint32Array(t),i,r)}}class Aa extends Oi{constructor(t,i,r){super(new Float32Array(t),i,r)}}let uT=0;const vi=new ln,qd=new Pn,Qs=new te,si=new Dl,ml=new Dl,Mn=new te;class Ca extends Qr{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:uT++}),this.uuid=hr(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Lx(t)?Hx:Fx)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,i){return this.attributes[t]=i,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,i,r=0){this.groups.push({start:t,count:i,materialIndex:r})}clearGroups(){this.groups=[]}setDrawRange(t,i){this.drawRange.start=t,this.drawRange.count=i}applyMatrix4(t){const i=this.attributes.position;i!==void 0&&(i.applyMatrix4(t),i.needsUpdate=!0);const r=this.attributes.normal;if(r!==void 0){const c=new gt().getNormalMatrix(t);r.applyNormalMatrix(c),r.needsUpdate=!0}const l=this.attributes.tangent;return l!==void 0&&(l.transformDirection(t),l.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return vi.makeRotationFromQuaternion(t),this.applyMatrix4(vi),this}rotateX(t){return vi.makeRotationX(t),this.applyMatrix4(vi),this}rotateY(t){return vi.makeRotationY(t),this.applyMatrix4(vi),this}rotateZ(t){return vi.makeRotationZ(t),this.applyMatrix4(vi),this}translate(t,i,r){return vi.makeTranslation(t,i,r),this.applyMatrix4(vi),this}scale(t,i,r){return vi.makeScale(t,i,r),this.applyMatrix4(vi),this}lookAt(t){return qd.lookAt(t),qd.updateMatrix(),this.applyMatrix4(qd.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Qs).negate(),this.translate(Qs.x,Qs.y,Qs.z),this}setFromPoints(t){const i=[];for(let r=0,l=t.length;r<l;r++){const c=t[r];i.push(c.x,c.y,c.z||0)}return this.setAttribute("position",new Aa(i,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Dl);const t=this.attributes.position,i=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new te(-1/0,-1/0,-1/0),new te(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),i)for(let r=0,l=i.length;r<l;r++){const c=i[r];si.setFromBufferAttribute(c),this.morphTargetsRelative?(Mn.addVectors(this.boundingBox.min,si.min),this.boundingBox.expandByPoint(Mn),Mn.addVectors(this.boundingBox.max,si.max),this.boundingBox.expandByPoint(Mn)):(this.boundingBox.expandByPoint(si.min),this.boundingBox.expandByPoint(si.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ap);const t=this.attributes.position,i=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new te,1/0);return}if(t){const r=this.boundingSphere.center;if(si.setFromBufferAttribute(t),i)for(let c=0,d=i.length;c<d;c++){const h=i[c];ml.setFromBufferAttribute(h),this.morphTargetsRelative?(Mn.addVectors(si.min,ml.min),si.expandByPoint(Mn),Mn.addVectors(si.max,ml.max),si.expandByPoint(Mn)):(si.expandByPoint(ml.min),si.expandByPoint(ml.max))}si.getCenter(r);let l=0;for(let c=0,d=t.count;c<d;c++)Mn.fromBufferAttribute(t,c),l=Math.max(l,r.distanceToSquared(Mn));if(i)for(let c=0,d=i.length;c<d;c++){const h=i[c],p=this.morphTargetsRelative;for(let v=0,g=h.count;v<g;v++)Mn.fromBufferAttribute(h,v),p&&(Qs.fromBufferAttribute(t,v),Mn.add(Qs)),l=Math.max(l,r.distanceToSquared(Mn))}this.boundingSphere.radius=Math.sqrt(l),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,i=this.attributes;if(t===null||i.position===void 0||i.normal===void 0||i.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const r=t.array,l=i.position.array,c=i.normal.array,d=i.uv.array,h=l.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Oi(new Float32Array(4*h),4));const p=this.getAttribute("tangent").array,v=[],g=[];for(let N=0;N<h;N++)v[N]=new te,g[N]=new te;const m=new te,_=new te,M=new te,b=new Qe,A=new Qe,S=new Qe,x=new te,z=new te;function D(N,he,oe){m.fromArray(l,N*3),_.fromArray(l,he*3),M.fromArray(l,oe*3),b.fromArray(d,N*2),A.fromArray(d,he*2),S.fromArray(d,oe*2),_.sub(m),M.sub(m),A.sub(b),S.sub(b);const W=1/(A.x*S.y-S.x*A.y);isFinite(W)&&(x.copy(_).multiplyScalar(S.y).addScaledVector(M,-A.y).multiplyScalar(W),z.copy(M).multiplyScalar(A.x).addScaledVector(_,-S.x).multiplyScalar(W),v[N].add(x),v[he].add(x),v[oe].add(x),g[N].add(z),g[he].add(z),g[oe].add(z))}let O=this.groups;O.length===0&&(O=[{start:0,count:r.length}]);for(let N=0,he=O.length;N<he;++N){const oe=O[N],W=oe.start,ie=oe.count;for(let $=W,X=W+ie;$<X;$+=3)D(r[$+0],r[$+1],r[$+2])}const B=new te,H=new te,C=new te,J=new te;function R(N){C.fromArray(c,N*3),J.copy(C);const he=v[N];B.copy(he),B.sub(C.multiplyScalar(C.dot(he))).normalize(),H.crossVectors(J,he);const W=H.dot(g[N])<0?-1:1;p[N*4]=B.x,p[N*4+1]=B.y,p[N*4+2]=B.z,p[N*4+3]=W}for(let N=0,he=O.length;N<he;++N){const oe=O[N],W=oe.start,ie=oe.count;for(let $=W,X=W+ie;$<X;$+=3)R(r[$+0]),R(r[$+1]),R(r[$+2])}}computeVertexNormals(){const t=this.index,i=this.getAttribute("position");if(i!==void 0){let r=this.getAttribute("normal");if(r===void 0)r=new Oi(new Float32Array(i.count*3),3),this.setAttribute("normal",r);else for(let _=0,M=r.count;_<M;_++)r.setXYZ(_,0,0,0);const l=new te,c=new te,d=new te,h=new te,p=new te,v=new te,g=new te,m=new te;if(t)for(let _=0,M=t.count;_<M;_+=3){const b=t.getX(_+0),A=t.getX(_+1),S=t.getX(_+2);l.fromBufferAttribute(i,b),c.fromBufferAttribute(i,A),d.fromBufferAttribute(i,S),g.subVectors(d,c),m.subVectors(l,c),g.cross(m),h.fromBufferAttribute(r,b),p.fromBufferAttribute(r,A),v.fromBufferAttribute(r,S),h.add(g),p.add(g),v.add(g),r.setXYZ(b,h.x,h.y,h.z),r.setXYZ(A,p.x,p.y,p.z),r.setXYZ(S,v.x,v.y,v.z)}else for(let _=0,M=i.count;_<M;_+=3)l.fromBufferAttribute(i,_+0),c.fromBufferAttribute(i,_+1),d.fromBufferAttribute(i,_+2),g.subVectors(d,c),m.subVectors(l,c),g.cross(m),r.setXYZ(_+0,g.x,g.y,g.z),r.setXYZ(_+1,g.x,g.y,g.z),r.setXYZ(_+2,g.x,g.y,g.z);this.normalizeNormals(),r.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let i=0,r=t.count;i<r;i++)Mn.fromBufferAttribute(t,i),Mn.normalize(),t.setXYZ(i,Mn.x,Mn.y,Mn.z)}toNonIndexed(){function t(h,p){const v=h.array,g=h.itemSize,m=h.normalized,_=new v.constructor(p.length*g);let M=0,b=0;for(let A=0,S=p.length;A<S;A++){h.isInterleavedBufferAttribute?M=p[A]*h.data.stride+h.offset:M=p[A]*g;for(let x=0;x<g;x++)_[b++]=v[M++]}return new Oi(_,g,m)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const i=new Ca,r=this.index.array,l=this.attributes;for(const h in l){const p=l[h],v=t(p,r);i.setAttribute(h,v)}const c=this.morphAttributes;for(const h in c){const p=[],v=c[h];for(let g=0,m=v.length;g<m;g++){const _=v[g],M=t(_,r);p.push(M)}i.morphAttributes[h]=p}i.morphTargetsRelative=this.morphTargetsRelative;const d=this.groups;for(let h=0,p=d.length;h<p;h++){const v=d[h];i.addGroup(v.start,v.count,v.materialIndex)}return i}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const p=this.parameters;for(const v in p)p[v]!==void 0&&(t[v]=p[v]);return t}t.data={attributes:{}};const i=this.index;i!==null&&(t.data.index={type:i.array.constructor.name,array:Array.prototype.slice.call(i.array)});const r=this.attributes;for(const p in r){const v=r[p];t.data.attributes[p]=v.toJSON(t.data)}const l={};let c=!1;for(const p in this.morphAttributes){const v=this.morphAttributes[p],g=[];for(let m=0,_=v.length;m<_;m++){const M=v[m];g.push(M.toJSON(t.data))}g.length>0&&(l[p]=g,c=!0)}c&&(t.data.morphAttributes=l,t.data.morphTargetsRelative=this.morphTargetsRelative);const d=this.groups;d.length>0&&(t.data.groups=JSON.parse(JSON.stringify(d)));const h=this.boundingSphere;return h!==null&&(t.data.boundingSphere={center:h.center.toArray(),radius:h.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const i={};this.name=t.name;const r=t.index;r!==null&&this.setIndex(r.clone(i));const l=t.attributes;for(const v in l){const g=l[v];this.setAttribute(v,g.clone(i))}const c=t.morphAttributes;for(const v in c){const g=[],m=c[v];for(let _=0,M=m.length;_<M;_++)g.push(m[_].clone(i));this.morphAttributes[v]=g}this.morphTargetsRelative=t.morphTargetsRelative;const d=t.groups;for(let v=0,g=d.length;v<g;v++){const m=d[v];this.addGroup(m.start,m.count,m.materialIndex)}const h=t.boundingBox;h!==null&&(this.boundingBox=h.clone());const p=t.boundingSphere;return p!==null&&(this.boundingSphere=p.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const V_=new ln,Hr=new Px,uc=new Ap,j_=new te,Ks=new te,Js=new te,$s=new te,Yd=new te,cc=new te,fc=new Qe,hc=new Qe,dc=new Qe,k_=new te,X_=new te,W_=new te,pc=new te,mc=new te;class jt extends Pn{constructor(t=new Ca,i=new Bx){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=i,this.updateMorphTargets()}copy(t,i){return super.copy(t,i),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const i=this.geometry.morphAttributes,r=Object.keys(i);if(r.length>0){const l=i[r[0]];if(l!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let c=0,d=l.length;c<d;c++){const h=l[c].name||String(c);this.morphTargetInfluences.push(0),this.morphTargetDictionary[h]=c}}}}getVertexPosition(t,i){const r=this.geometry,l=r.attributes.position,c=r.morphAttributes.position,d=r.morphTargetsRelative;i.fromBufferAttribute(l,t);const h=this.morphTargetInfluences;if(c&&h){cc.set(0,0,0);for(let p=0,v=c.length;p<v;p++){const g=h[p],m=c[p];g!==0&&(Yd.fromBufferAttribute(m,t),d?cc.addScaledVector(Yd,g):cc.addScaledVector(Yd.sub(i),g))}i.add(cc)}return i}raycast(t,i){const r=this.geometry,l=this.material,c=this.matrixWorld;l!==void 0&&(r.boundingSphere===null&&r.computeBoundingSphere(),uc.copy(r.boundingSphere),uc.applyMatrix4(c),Hr.copy(t.ray).recast(t.near),!(uc.containsPoint(Hr.origin)===!1&&(Hr.intersectSphere(uc,j_)===null||Hr.origin.distanceToSquared(j_)>(t.far-t.near)**2))&&(V_.copy(c).invert(),Hr.copy(t.ray).applyMatrix4(V_),!(r.boundingBox!==null&&Hr.intersectsBox(r.boundingBox)===!1)&&this._computeIntersections(t,i,Hr)))}_computeIntersections(t,i,r){let l;const c=this.geometry,d=this.material,h=c.index,p=c.attributes.position,v=c.attributes.uv,g=c.attributes.uv1,m=c.attributes.normal,_=c.groups,M=c.drawRange;if(h!==null)if(Array.isArray(d))for(let b=0,A=_.length;b<A;b++){const S=_[b],x=d[S.materialIndex],z=Math.max(S.start,M.start),D=Math.min(h.count,Math.min(S.start+S.count,M.start+M.count));for(let O=z,B=D;O<B;O+=3){const H=h.getX(O),C=h.getX(O+1),J=h.getX(O+2);l=gc(this,x,t,r,v,g,m,H,C,J),l&&(l.faceIndex=Math.floor(O/3),l.face.materialIndex=S.materialIndex,i.push(l))}}else{const b=Math.max(0,M.start),A=Math.min(h.count,M.start+M.count);for(let S=b,x=A;S<x;S+=3){const z=h.getX(S),D=h.getX(S+1),O=h.getX(S+2);l=gc(this,d,t,r,v,g,m,z,D,O),l&&(l.faceIndex=Math.floor(S/3),i.push(l))}}else if(p!==void 0)if(Array.isArray(d))for(let b=0,A=_.length;b<A;b++){const S=_[b],x=d[S.materialIndex],z=Math.max(S.start,M.start),D=Math.min(p.count,Math.min(S.start+S.count,M.start+M.count));for(let O=z,B=D;O<B;O+=3){const H=O,C=O+1,J=O+2;l=gc(this,x,t,r,v,g,m,H,C,J),l&&(l.faceIndex=Math.floor(O/3),l.face.materialIndex=S.materialIndex,i.push(l))}}else{const b=Math.max(0,M.start),A=Math.min(p.count,M.start+M.count);for(let S=b,x=A;S<x;S+=3){const z=S,D=S+1,O=S+2;l=gc(this,d,t,r,v,g,m,z,D,O),l&&(l.faceIndex=Math.floor(S/3),i.push(l))}}}}function cT(o,t,i,r,l,c,d,h){let p;if(t.side===Qn?p=r.intersectTriangle(d,c,l,!0,h):p=r.intersectTriangle(l,c,d,t.side===Qi,h),p===null)return null;mc.copy(h),mc.applyMatrix4(o.matrixWorld);const v=i.ray.origin.distanceTo(mc);return v<i.near||v>i.far?null:{distance:v,point:mc.clone(),object:o}}function gc(o,t,i,r,l,c,d,h,p,v){o.getVertexPosition(h,Ks),o.getVertexPosition(p,Js),o.getVertexPosition(v,$s);const g=cT(o,t,i,r,Ks,Js,$s,pc);if(g){l&&(fc.fromBufferAttribute(l,h),hc.fromBufferAttribute(l,p),dc.fromBufferAttribute(l,v),g.uv=Si.getInterpolation(pc,Ks,Js,$s,fc,hc,dc,new Qe)),c&&(fc.fromBufferAttribute(c,h),hc.fromBufferAttribute(c,p),dc.fromBufferAttribute(c,v),g.uv1=Si.getInterpolation(pc,Ks,Js,$s,fc,hc,dc,new Qe),g.uv2=g.uv1),d&&(k_.fromBufferAttribute(d,h),X_.fromBufferAttribute(d,p),W_.fromBufferAttribute(d,v),g.normal=Si.getInterpolation(pc,Ks,Js,$s,k_,X_,W_,new te),g.normal.dot(r.direction)>0&&g.normal.multiplyScalar(-1));const m={a:h,b:p,c:v,normal:new te,materialIndex:0};Si.getNormal(Ks,Js,$s,m.normal),g.face=m}return g}class on extends Ca{constructor(t=1,i=1,r=1,l=1,c=1,d=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:i,depth:r,widthSegments:l,heightSegments:c,depthSegments:d};const h=this;l=Math.floor(l),c=Math.floor(c),d=Math.floor(d);const p=[],v=[],g=[],m=[];let _=0,M=0;b("z","y","x",-1,-1,r,i,t,d,c,0),b("z","y","x",1,-1,r,i,-t,d,c,1),b("x","z","y",1,1,t,r,i,l,d,2),b("x","z","y",1,-1,t,r,-i,l,d,3),b("x","y","z",1,-1,t,i,r,l,c,4),b("x","y","z",-1,-1,t,i,-r,l,c,5),this.setIndex(p),this.setAttribute("position",new Aa(v,3)),this.setAttribute("normal",new Aa(g,3)),this.setAttribute("uv",new Aa(m,2));function b(A,S,x,z,D,O,B,H,C,J,R){const N=O/C,he=B/J,oe=O/2,W=B/2,ie=H/2,$=C+1,X=J+1;let Y=0,ee=0;const xe=new te;for(let fe=0;fe<X;fe++){const re=fe*he-W;for(let se=0;se<$;se++){const Oe=se*N-oe;xe[A]=Oe*z,xe[S]=re*D,xe[x]=ie,v.push(xe.x,xe.y,xe.z),xe[A]=0,xe[S]=0,xe[x]=H>0?1:-1,g.push(xe.x,xe.y,xe.z),m.push(se/C),m.push(1-fe/J),Y+=1}}for(let fe=0;fe<J;fe++)for(let re=0;re<C;re++){const se=_+re+$*fe,Oe=_+re+$*(fe+1),L=_+(re+1)+$*(fe+1),K=_+(re+1)+$*fe;p.push(se,Oe,K),p.push(Oe,L,K),ee+=6}h.addGroup(M,ee,R),M+=ee,_+=Y}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new on(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function vo(o){const t={};for(const i in o){t[i]={};for(const r in o[i]){const l=o[i][r];l&&(l.isColor||l.isMatrix3||l.isMatrix4||l.isVector2||l.isVector3||l.isVector4||l.isTexture||l.isQuaternion)?l.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[i][r]=null):t[i][r]=l.clone():Array.isArray(l)?t[i][r]=l.slice():t[i][r]=l}}return t}function Vn(o){const t={};for(let i=0;i<o.length;i++){const r=vo(o[i]);for(const l in r)t[l]=r[l]}return t}function fT(o){const t=[];for(let i=0;i<o.length;i++)t.push(o[i].clone());return t}function Gx(o){return o.getRenderTarget()===null?o.outputColorSpace:Ki}const Vx={clone:vo,merge:Vn};var hT=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,dT=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Ra extends _o{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=hT,this.fragmentShader=dT,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=vo(t.uniforms),this.uniformsGroups=fT(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const i=super.toJSON(t);i.glslVersion=this.glslVersion,i.uniforms={};for(const l in this.uniforms){const d=this.uniforms[l].value;d&&d.isTexture?i.uniforms[l]={type:"t",value:d.toJSON(t).uuid}:d&&d.isColor?i.uniforms[l]={type:"c",value:d.getHex()}:d&&d.isVector2?i.uniforms[l]={type:"v2",value:d.toArray()}:d&&d.isVector3?i.uniforms[l]={type:"v3",value:d.toArray()}:d&&d.isVector4?i.uniforms[l]={type:"v4",value:d.toArray()}:d&&d.isMatrix3?i.uniforms[l]={type:"m3",value:d.toArray()}:d&&d.isMatrix4?i.uniforms[l]={type:"m4",value:d.toArray()}:i.uniforms[l]={value:d}}Object.keys(this.defines).length>0&&(i.defines=this.defines),i.vertexShader=this.vertexShader,i.fragmentShader=this.fragmentShader,i.lights=this.lights,i.clipping=this.clipping;const r={};for(const l in this.extensions)this.extensions[l]===!0&&(r[l]=!0);return Object.keys(r).length>0&&(i.extensions=r),i}}class jx extends Pn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ln,this.projectionMatrix=new ln,this.projectionMatrixInverse=new ln,this.coordinateSystem=ba}copy(t,i){return super.copy(t,i),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const i=this.matrixWorld.elements;return t.set(-i[8],-i[9],-i[10]).normalize()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,i){super.updateWorldMatrix(t,i),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class oi extends jx{constructor(t=50,i=1,r=.1,l=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=r,this.far=l,this.focus=10,this.aspect=i,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,i){return super.copy(t,i),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const i=.5*this.getFilmHeight()/t;this.fov=mp*2*Math.atan(i),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Rc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return mp*2*Math.atan(Math.tan(Rc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,i,r,l,c,d){this.aspect=t/i,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=i,this.view.offsetX=r,this.view.offsetY=l,this.view.width=c,this.view.height=d,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let i=t*Math.tan(Rc*.5*this.fov)/this.zoom,r=2*i,l=this.aspect*r,c=-.5*l;const d=this.view;if(this.view!==null&&this.view.enabled){const p=d.fullWidth,v=d.fullHeight;c+=d.offsetX*l/p,i-=d.offsetY*r/v,l*=d.width/p,r*=d.height/v}const h=this.filmOffset;h!==0&&(c+=t*h/this.getFilmWidth()),this.projectionMatrix.makePerspective(c,c+l,i,i-r,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const i=super.toJSON(t);return i.object.fov=this.fov,i.object.zoom=this.zoom,i.object.near=this.near,i.object.far=this.far,i.object.focus=this.focus,i.object.aspect=this.aspect,this.view!==null&&(i.object.view=Object.assign({},this.view)),i.object.filmGauge=this.filmGauge,i.object.filmOffset=this.filmOffset,i}}const eo=-90,to=1;class pT extends Pn{constructor(t,i,r){super(),this.type="CubeCamera",this.renderTarget=r,this.coordinateSystem=null;const l=new oi(eo,to,t,i);l.layers=this.layers,this.add(l);const c=new oi(eo,to,t,i);c.layers=this.layers,this.add(c);const d=new oi(eo,to,t,i);d.layers=this.layers,this.add(d);const h=new oi(eo,to,t,i);h.layers=this.layers,this.add(h);const p=new oi(eo,to,t,i);p.layers=this.layers,this.add(p);const v=new oi(eo,to,t,i);v.layers=this.layers,this.add(v)}updateCoordinateSystem(){const t=this.coordinateSystem,i=this.children.concat(),[r,l,c,d,h,p]=i;for(const v of i)this.remove(v);if(t===ba)r.up.set(0,1,0),r.lookAt(1,0,0),l.up.set(0,1,0),l.lookAt(-1,0,0),c.up.set(0,0,-1),c.lookAt(0,1,0),d.up.set(0,0,1),d.lookAt(0,-1,0),h.up.set(0,1,0),h.lookAt(0,0,1),p.up.set(0,1,0),p.lookAt(0,0,-1);else if(t===Pc)r.up.set(0,-1,0),r.lookAt(-1,0,0),l.up.set(0,-1,0),l.lookAt(1,0,0),c.up.set(0,0,1),c.lookAt(0,1,0),d.up.set(0,0,-1),d.lookAt(0,-1,0),h.up.set(0,-1,0),h.lookAt(0,0,1),p.up.set(0,-1,0),p.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const v of i)this.add(v),v.updateMatrixWorld()}update(t,i){this.parent===null&&this.updateMatrixWorld();const r=this.renderTarget;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[l,c,d,h,p,v]=this.children,g=t.getRenderTarget(),m=t.xr.enabled;t.xr.enabled=!1;const _=r.texture.generateMipmaps;r.texture.generateMipmaps=!1,t.setRenderTarget(r,0),t.render(i,l),t.setRenderTarget(r,1),t.render(i,c),t.setRenderTarget(r,2),t.render(i,d),t.setRenderTarget(r,3),t.render(i,h),t.setRenderTarget(r,4),t.render(i,p),r.texture.generateMipmaps=_,t.setRenderTarget(r,5),t.render(i,v),t.setRenderTarget(g),t.xr.enabled=m,r.texture.needsPMREMUpdate=!0}}class kx extends On{constructor(t,i,r,l,c,d,h,p,v,g){t=t!==void 0?t:[],i=i!==void 0?i:ho,super(t,i,r,l,c,d,h,p,v,g),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class mT extends wa{constructor(t=1,i={}){super(t,t,i),this.isWebGLCubeRenderTarget=!0;const r={width:t,height:t,depth:1},l=[r,r,r,r,r,r];i.encoding!==void 0&&(bl("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),i.colorSpace=i.encoding===qr?Zt:Yr),this.texture=new kx(l,i.mapping,i.wrapS,i.wrapT,i.magFilter,i.minFilter,i.format,i.type,i.anisotropy,i.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=i.generateMipmaps!==void 0?i.generateMipmaps:!1,this.texture.minFilter=i.minFilter!==void 0?i.minFilter:xi}fromEquirectangularTexture(t,i){this.texture.type=i.type,this.texture.colorSpace=i.colorSpace,this.texture.generateMipmaps=i.generateMipmaps,this.texture.minFilter=i.minFilter,this.texture.magFilter=i.magFilter;const r={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},l=new on(5,5,5),c=new Ra({name:"CubemapFromEquirect",uniforms:vo(r.uniforms),vertexShader:r.vertexShader,fragmentShader:r.fragmentShader,side:Qn,blending:Ta});c.uniforms.tEquirect.value=i;const d=new jt(l,c),h=i.minFilter;return i.minFilter===wl&&(i.minFilter=xi),new pT(1,10,this).update(t,d),i.minFilter=h,d.geometry.dispose(),d.material.dispose(),this}clear(t,i,r,l){const c=t.getRenderTarget();for(let d=0;d<6;d++)t.setRenderTarget(this,d),t.clear(i,r,l);t.setRenderTarget(c)}}const Zd=new te,gT=new te,vT=new gt;class lr{constructor(t=new te(1,0,0),i=0){this.isPlane=!0,this.normal=t,this.constant=i}set(t,i){return this.normal.copy(t),this.constant=i,this}setComponents(t,i,r,l){return this.normal.set(t,i,r),this.constant=l,this}setFromNormalAndCoplanarPoint(t,i){return this.normal.copy(t),this.constant=-i.dot(this.normal),this}setFromCoplanarPoints(t,i,r){const l=Zd.subVectors(r,i).cross(gT.subVectors(t,i)).normalize();return this.setFromNormalAndCoplanarPoint(l,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,i){return i.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,i){const r=t.delta(Zd),l=this.normal.dot(r);if(l===0)return this.distanceToPoint(t.start)===0?i.copy(t.start):null;const c=-(t.start.dot(this.normal)+this.constant)/l;return c<0||c>1?null:i.copy(t.start).addScaledVector(r,c)}intersectsLine(t){const i=this.distanceToPoint(t.start),r=this.distanceToPoint(t.end);return i<0&&r>0||r<0&&i>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,i){const r=i||vT.getNormalMatrix(t),l=this.coplanarPoint(Zd).applyMatrix4(t),c=this.normal.applyMatrix3(r).normalize();return this.constant=-l.dot(c),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Gr=new Ap,vc=new te;class wp{constructor(t=new lr,i=new lr,r=new lr,l=new lr,c=new lr,d=new lr){this.planes=[t,i,r,l,c,d]}set(t,i,r,l,c,d){const h=this.planes;return h[0].copy(t),h[1].copy(i),h[2].copy(r),h[3].copy(l),h[4].copy(c),h[5].copy(d),this}copy(t){const i=this.planes;for(let r=0;r<6;r++)i[r].copy(t.planes[r]);return this}setFromProjectionMatrix(t,i=ba){const r=this.planes,l=t.elements,c=l[0],d=l[1],h=l[2],p=l[3],v=l[4],g=l[5],m=l[6],_=l[7],M=l[8],b=l[9],A=l[10],S=l[11],x=l[12],z=l[13],D=l[14],O=l[15];if(r[0].setComponents(p-c,_-v,S-M,O-x).normalize(),r[1].setComponents(p+c,_+v,S+M,O+x).normalize(),r[2].setComponents(p+d,_+g,S+b,O+z).normalize(),r[3].setComponents(p-d,_-g,S-b,O-z).normalize(),r[4].setComponents(p-h,_-m,S-A,O-D).normalize(),i===ba)r[5].setComponents(p+h,_+m,S+A,O+D).normalize();else if(i===Pc)r[5].setComponents(h,m,A,D).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+i);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Gr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const i=t.geometry;i.boundingSphere===null&&i.computeBoundingSphere(),Gr.copy(i.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Gr)}intersectsSprite(t){return Gr.center.set(0,0,0),Gr.radius=.7071067811865476,Gr.applyMatrix4(t.matrixWorld),this.intersectsSphere(Gr)}intersectsSphere(t){const i=this.planes,r=t.center,l=-t.radius;for(let c=0;c<6;c++)if(i[c].distanceToPoint(r)<l)return!1;return!0}intersectsBox(t){const i=this.planes;for(let r=0;r<6;r++){const l=i[r];if(vc.x=l.normal.x>0?t.max.x:t.min.x,vc.y=l.normal.y>0?t.max.y:t.min.y,vc.z=l.normal.z>0?t.max.z:t.min.z,l.distanceToPoint(vc)<0)return!1}return!0}containsPoint(t){const i=this.planes;for(let r=0;r<6;r++)if(i[r].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Xx(){let o=null,t=!1,i=null,r=null;function l(c,d){i(c,d),r=o.requestAnimationFrame(l)}return{start:function(){t!==!0&&i!==null&&(r=o.requestAnimationFrame(l),t=!0)},stop:function(){o.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(c){i=c},setContext:function(c){o=c}}}function _T(o,t){const i=t.isWebGL2,r=new WeakMap;function l(v,g){const m=v.array,_=v.usage,M=o.createBuffer();o.bindBuffer(g,M),o.bufferData(g,m,_),v.onUploadCallback();let b;if(m instanceof Float32Array)b=o.FLOAT;else if(m instanceof Uint16Array)if(v.isFloat16BufferAttribute)if(i)b=o.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else b=o.UNSIGNED_SHORT;else if(m instanceof Int16Array)b=o.SHORT;else if(m instanceof Uint32Array)b=o.UNSIGNED_INT;else if(m instanceof Int32Array)b=o.INT;else if(m instanceof Int8Array)b=o.BYTE;else if(m instanceof Uint8Array)b=o.UNSIGNED_BYTE;else if(m instanceof Uint8ClampedArray)b=o.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+m);return{buffer:M,type:b,bytesPerElement:m.BYTES_PER_ELEMENT,version:v.version}}function c(v,g,m){const _=g.array,M=g.updateRange;o.bindBuffer(m,v),M.count===-1?o.bufferSubData(m,0,_):(i?o.bufferSubData(m,M.offset*_.BYTES_PER_ELEMENT,_,M.offset,M.count):o.bufferSubData(m,M.offset*_.BYTES_PER_ELEMENT,_.subarray(M.offset,M.offset+M.count)),M.count=-1),g.onUploadCallback()}function d(v){return v.isInterleavedBufferAttribute&&(v=v.data),r.get(v)}function h(v){v.isInterleavedBufferAttribute&&(v=v.data);const g=r.get(v);g&&(o.deleteBuffer(g.buffer),r.delete(v))}function p(v,g){if(v.isGLBufferAttribute){const _=r.get(v);(!_||_.version<v.version)&&r.set(v,{buffer:v.buffer,type:v.type,bytesPerElement:v.elementSize,version:v.version});return}v.isInterleavedBufferAttribute&&(v=v.data);const m=r.get(v);m===void 0?r.set(v,l(v,g)):m.version<v.version&&(c(m.buffer,v,g),m.version=v.version)}return{get:d,remove:h,update:p}}class Rp extends Ca{constructor(t=1,i=1,r=1,l=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:i,widthSegments:r,heightSegments:l};const c=t/2,d=i/2,h=Math.floor(r),p=Math.floor(l),v=h+1,g=p+1,m=t/h,_=i/p,M=[],b=[],A=[],S=[];for(let x=0;x<g;x++){const z=x*_-d;for(let D=0;D<v;D++){const O=D*m-c;b.push(O,-z,0),A.push(0,0,1),S.push(D/h),S.push(1-x/p)}}for(let x=0;x<p;x++)for(let z=0;z<h;z++){const D=z+v*x,O=z+v*(x+1),B=z+1+v*(x+1),H=z+1+v*x;M.push(D,O,H),M.push(O,B,H)}this.setIndex(M),this.setAttribute("position",new Aa(b,3)),this.setAttribute("normal",new Aa(A,3)),this.setAttribute("uv",new Aa(S,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Rp(t.width,t.height,t.widthSegments,t.heightSegments)}}var yT=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,xT=`#ifdef USE_ALPHAHASH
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
#endif`,ST=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,MT=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,ET=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,bT=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,TT=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometry.normal, geometry.viewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,AT=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,wT=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,RT=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,CT=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,DT=`#ifdef USE_IRIDESCENCE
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
#endif`,LT=`#ifdef USE_BUMPMAP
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
#endif`,UT=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,NT=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,OT=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,PT=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,zT=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,IT=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,BT=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,FT=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,HT=`#define PI 3.141592653589793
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
} // validated`,GT=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,VT=`vec3 transformedNormal = objectNormal;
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
#endif`,jT=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,kT=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,XT=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,WT=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,qT="gl_FragColor = linearToOutputTexel( gl_FragColor );",YT=`vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ZT=`#ifdef USE_ENVMAP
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
#endif`,QT=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,KT=`#ifdef USE_ENVMAP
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
#endif`,JT=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,$T=`#ifdef USE_ENVMAP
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
#endif`,eA=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,tA=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,nA=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,iA=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,aA=`#ifdef USE_GRADIENTMAP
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
}`,rA=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,sA=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,oA=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lA=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,uA=`uniform bool receiveShadow;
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
#endif`,cA=`#ifdef USE_ENVMAP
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
#endif`,fA=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,hA=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,dA=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,pA=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,mA=`PhysicalMaterial material;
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
#endif`,gA=`struct PhysicalMaterial {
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
}`,vA=`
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
#endif`,_A=`#if defined( RE_IndirectDiffuse )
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
#endif`,yA=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometry, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometry, material, reflectedLight );
#endif`,xA=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,SA=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,MA=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,EA=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,bA=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,TA=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,AA=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,wA=`#if defined( USE_POINTS_UV )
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
#endif`,RA=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,CA=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,DA=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,LA=`#ifdef USE_MORPHNORMALS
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
#endif`,UA=`#ifdef USE_MORPHTARGETS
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
#endif`,NA=`#ifdef USE_MORPHTARGETS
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
#endif`,OA=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 geometryNormal = normal;`,PA=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,zA=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,IA=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,BA=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,FA=`#ifdef USE_NORMALMAP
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
#endif`,HA=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = geometryNormal;
#endif`,GA=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,VA=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,jA=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,kA=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,XA=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,WA=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,qA=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,YA=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ZA=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,QA=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,KA=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,JA=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,$A=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,e2=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,t2=`float getShadowMask() {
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
}`,n2=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,i2=`#ifdef USE_SKINNING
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
#endif`,a2=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,r2=`#ifdef USE_SKINNING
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
#endif`,s2=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,o2=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,l2=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,u2=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,c2=`#ifdef USE_TRANSMISSION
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
#endif`,f2=`#ifdef USE_TRANSMISSION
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
#endif`,h2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,d2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,p2=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,m2=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const g2=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,v2=`uniform sampler2D t2D;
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
}`,_2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,y2=`#ifdef ENVMAP_TYPE_CUBE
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
}`,x2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,S2=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,M2=`#include <common>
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
}`,E2=`#if DEPTH_PACKING == 3200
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
}`,b2=`#define DISTANCE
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
}`,T2=`#define DISTANCE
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
}`,A2=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,w2=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,R2=`uniform float scale;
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
}`,C2=`uniform vec3 diffuse;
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
}`,D2=`#include <common>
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
}`,L2=`uniform vec3 diffuse;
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
}`,U2=`#define LAMBERT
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
}`,N2=`#define LAMBERT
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
}`,O2=`#define MATCAP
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
}`,P2=`#define MATCAP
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
}`,z2=`#define NORMAL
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
}`,I2=`#define NORMAL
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
}`,B2=`#define PHONG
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
}`,F2=`#define PHONG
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
}`,H2=`#define STANDARD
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
}`,G2=`#define STANDARD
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
}`,V2=`#define TOON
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
}`,j2=`#define TOON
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
}`,k2=`uniform float size;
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
}`,X2=`uniform vec3 diffuse;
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
}`,W2=`#include <common>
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
}`,q2=`uniform vec3 color;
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
}`,Y2=`uniform float rotation;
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
}`,Z2=`uniform vec3 diffuse;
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
}`,ft={alphahash_fragment:yT,alphahash_pars_fragment:xT,alphamap_fragment:ST,alphamap_pars_fragment:MT,alphatest_fragment:ET,alphatest_pars_fragment:bT,aomap_fragment:TT,aomap_pars_fragment:AT,begin_vertex:wT,beginnormal_vertex:RT,bsdfs:CT,iridescence_fragment:DT,bumpmap_pars_fragment:LT,clipping_planes_fragment:UT,clipping_planes_pars_fragment:NT,clipping_planes_pars_vertex:OT,clipping_planes_vertex:PT,color_fragment:zT,color_pars_fragment:IT,color_pars_vertex:BT,color_vertex:FT,common:HT,cube_uv_reflection_fragment:GT,defaultnormal_vertex:VT,displacementmap_pars_vertex:jT,displacementmap_vertex:kT,emissivemap_fragment:XT,emissivemap_pars_fragment:WT,colorspace_fragment:qT,colorspace_pars_fragment:YT,envmap_fragment:ZT,envmap_common_pars_fragment:QT,envmap_pars_fragment:KT,envmap_pars_vertex:JT,envmap_physical_pars_fragment:cA,envmap_vertex:$T,fog_vertex:eA,fog_pars_vertex:tA,fog_fragment:nA,fog_pars_fragment:iA,gradientmap_pars_fragment:aA,lightmap_fragment:rA,lightmap_pars_fragment:sA,lights_lambert_fragment:oA,lights_lambert_pars_fragment:lA,lights_pars_begin:uA,lights_toon_fragment:fA,lights_toon_pars_fragment:hA,lights_phong_fragment:dA,lights_phong_pars_fragment:pA,lights_physical_fragment:mA,lights_physical_pars_fragment:gA,lights_fragment_begin:vA,lights_fragment_maps:_A,lights_fragment_end:yA,logdepthbuf_fragment:xA,logdepthbuf_pars_fragment:SA,logdepthbuf_pars_vertex:MA,logdepthbuf_vertex:EA,map_fragment:bA,map_pars_fragment:TA,map_particle_fragment:AA,map_particle_pars_fragment:wA,metalnessmap_fragment:RA,metalnessmap_pars_fragment:CA,morphcolor_vertex:DA,morphnormal_vertex:LA,morphtarget_pars_vertex:UA,morphtarget_vertex:NA,normal_fragment_begin:OA,normal_fragment_maps:PA,normal_pars_fragment:zA,normal_pars_vertex:IA,normal_vertex:BA,normalmap_pars_fragment:FA,clearcoat_normal_fragment_begin:HA,clearcoat_normal_fragment_maps:GA,clearcoat_pars_fragment:VA,iridescence_pars_fragment:jA,opaque_fragment:kA,packing:XA,premultiplied_alpha_fragment:WA,project_vertex:qA,dithering_fragment:YA,dithering_pars_fragment:ZA,roughnessmap_fragment:QA,roughnessmap_pars_fragment:KA,shadowmap_pars_fragment:JA,shadowmap_pars_vertex:$A,shadowmap_vertex:e2,shadowmask_pars_fragment:t2,skinbase_vertex:n2,skinning_pars_vertex:i2,skinning_vertex:a2,skinnormal_vertex:r2,specularmap_fragment:s2,specularmap_pars_fragment:o2,tonemapping_fragment:l2,tonemapping_pars_fragment:u2,transmission_fragment:c2,transmission_pars_fragment:f2,uv_pars_fragment:h2,uv_pars_vertex:d2,uv_vertex:p2,worldpos_vertex:m2,background_vert:g2,background_frag:v2,backgroundCube_vert:_2,backgroundCube_frag:y2,cube_vert:x2,cube_frag:S2,depth_vert:M2,depth_frag:E2,distanceRGBA_vert:b2,distanceRGBA_frag:T2,equirect_vert:A2,equirect_frag:w2,linedashed_vert:R2,linedashed_frag:C2,meshbasic_vert:D2,meshbasic_frag:L2,meshlambert_vert:U2,meshlambert_frag:N2,meshmatcap_vert:O2,meshmatcap_frag:P2,meshnormal_vert:z2,meshnormal_frag:I2,meshphong_vert:B2,meshphong_frag:F2,meshphysical_vert:H2,meshphysical_frag:G2,meshtoon_vert:V2,meshtoon_frag:j2,points_vert:k2,points_frag:X2,shadow_vert:W2,shadow_frag:q2,sprite_vert:Y2,sprite_frag:Z2},Xe={common:{diffuse:{value:new Tt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new gt},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new gt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new gt},normalScale:{value:new Qe(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Tt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Tt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0},uvTransform:{value:new gt}},sprite:{diffuse:{value:new Tt(16777215)},opacity:{value:1},center:{value:new Qe(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new gt},alphaMap:{value:null},alphaMapTransform:{value:new gt},alphaTest:{value:0}}},Yi={basic:{uniforms:Vn([Xe.common,Xe.specularmap,Xe.envmap,Xe.aomap,Xe.lightmap,Xe.fog]),vertexShader:ft.meshbasic_vert,fragmentShader:ft.meshbasic_frag},lambert:{uniforms:Vn([Xe.common,Xe.specularmap,Xe.envmap,Xe.aomap,Xe.lightmap,Xe.emissivemap,Xe.bumpmap,Xe.normalmap,Xe.displacementmap,Xe.fog,Xe.lights,{emissive:{value:new Tt(0)}}]),vertexShader:ft.meshlambert_vert,fragmentShader:ft.meshlambert_frag},phong:{uniforms:Vn([Xe.common,Xe.specularmap,Xe.envmap,Xe.aomap,Xe.lightmap,Xe.emissivemap,Xe.bumpmap,Xe.normalmap,Xe.displacementmap,Xe.fog,Xe.lights,{emissive:{value:new Tt(0)},specular:{value:new Tt(1118481)},shininess:{value:30}}]),vertexShader:ft.meshphong_vert,fragmentShader:ft.meshphong_frag},standard:{uniforms:Vn([Xe.common,Xe.envmap,Xe.aomap,Xe.lightmap,Xe.emissivemap,Xe.bumpmap,Xe.normalmap,Xe.displacementmap,Xe.roughnessmap,Xe.metalnessmap,Xe.fog,Xe.lights,{emissive:{value:new Tt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ft.meshphysical_vert,fragmentShader:ft.meshphysical_frag},toon:{uniforms:Vn([Xe.common,Xe.aomap,Xe.lightmap,Xe.emissivemap,Xe.bumpmap,Xe.normalmap,Xe.displacementmap,Xe.gradientmap,Xe.fog,Xe.lights,{emissive:{value:new Tt(0)}}]),vertexShader:ft.meshtoon_vert,fragmentShader:ft.meshtoon_frag},matcap:{uniforms:Vn([Xe.common,Xe.bumpmap,Xe.normalmap,Xe.displacementmap,Xe.fog,{matcap:{value:null}}]),vertexShader:ft.meshmatcap_vert,fragmentShader:ft.meshmatcap_frag},points:{uniforms:Vn([Xe.points,Xe.fog]),vertexShader:ft.points_vert,fragmentShader:ft.points_frag},dashed:{uniforms:Vn([Xe.common,Xe.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ft.linedashed_vert,fragmentShader:ft.linedashed_frag},depth:{uniforms:Vn([Xe.common,Xe.displacementmap]),vertexShader:ft.depth_vert,fragmentShader:ft.depth_frag},normal:{uniforms:Vn([Xe.common,Xe.bumpmap,Xe.normalmap,Xe.displacementmap,{opacity:{value:1}}]),vertexShader:ft.meshnormal_vert,fragmentShader:ft.meshnormal_frag},sprite:{uniforms:Vn([Xe.sprite,Xe.fog]),vertexShader:ft.sprite_vert,fragmentShader:ft.sprite_frag},background:{uniforms:{uvTransform:{value:new gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ft.background_vert,fragmentShader:ft.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:ft.backgroundCube_vert,fragmentShader:ft.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ft.cube_vert,fragmentShader:ft.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ft.equirect_vert,fragmentShader:ft.equirect_frag},distanceRGBA:{uniforms:Vn([Xe.common,Xe.displacementmap,{referencePosition:{value:new te},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ft.distanceRGBA_vert,fragmentShader:ft.distanceRGBA_frag},shadow:{uniforms:Vn([Xe.lights,Xe.fog,{color:{value:new Tt(0)},opacity:{value:1}}]),vertexShader:ft.shadow_vert,fragmentShader:ft.shadow_frag}};Yi.physical={uniforms:Vn([Yi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new gt},clearcoatNormalScale:{value:new Qe(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new gt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new gt},sheen:{value:0},sheenColor:{value:new Tt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new gt},transmissionSamplerSize:{value:new Qe},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new gt},attenuationDistance:{value:0},attenuationColor:{value:new Tt(0)},specularColor:{value:new Tt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new gt},anisotropyVector:{value:new Qe},anisotropyMap:{value:null},anisotropyMapTransform:{value:new gt}}]),vertexShader:ft.meshphysical_vert,fragmentShader:ft.meshphysical_frag};const _c={r:0,b:0,g:0};function Q2(o,t,i,r,l,c,d){const h=new Tt(0);let p=c===!0?0:1,v,g,m=null,_=0,M=null;function b(S,x){let z=!1,D=x.isScene===!0?x.background:null;D&&D.isTexture&&(D=(x.backgroundBlurriness>0?i:t).get(D)),D===null?A(h,p):D&&D.isColor&&(A(D,1),z=!0);const O=o.xr.getEnvironmentBlendMode();O==="additive"?r.buffers.color.setClear(0,0,0,1,d):O==="alpha-blend"&&r.buffers.color.setClear(0,0,0,0,d),(o.autoClear||z)&&o.clear(o.autoClearColor,o.autoClearDepth,o.autoClearStencil),D&&(D.isCubeTexture||D.mapping===Fc)?(g===void 0&&(g=new jt(new on(1,1,1),new Ra({name:"BackgroundCubeMaterial",uniforms:vo(Yi.backgroundCube.uniforms),vertexShader:Yi.backgroundCube.vertexShader,fragmentShader:Yi.backgroundCube.fragmentShader,side:Qn,depthTest:!1,depthWrite:!1,fog:!1})),g.geometry.deleteAttribute("normal"),g.geometry.deleteAttribute("uv"),g.onBeforeRender=function(B,H,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(g.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),l.update(g)),g.material.uniforms.envMap.value=D,g.material.uniforms.flipEnvMap.value=D.isCubeTexture&&D.isRenderTargetTexture===!1?-1:1,g.material.uniforms.backgroundBlurriness.value=x.backgroundBlurriness,g.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,g.material.toneMapped=D.colorSpace!==Zt,(m!==D||_!==D.version||M!==o.toneMapping)&&(g.material.needsUpdate=!0,m=D,_=D.version,M=o.toneMapping),g.layers.enableAll(),S.unshift(g,g.geometry,g.material,0,0,null)):D&&D.isTexture&&(v===void 0&&(v=new jt(new Rp(2,2),new Ra({name:"BackgroundMaterial",uniforms:vo(Yi.background.uniforms),vertexShader:Yi.background.vertexShader,fragmentShader:Yi.background.fragmentShader,side:Qi,depthTest:!1,depthWrite:!1,fog:!1})),v.geometry.deleteAttribute("normal"),Object.defineProperty(v.material,"map",{get:function(){return this.uniforms.t2D.value}}),l.update(v)),v.material.uniforms.t2D.value=D,v.material.uniforms.backgroundIntensity.value=x.backgroundIntensity,v.material.toneMapped=D.colorSpace!==Zt,D.matrixAutoUpdate===!0&&D.updateMatrix(),v.material.uniforms.uvTransform.value.copy(D.matrix),(m!==D||_!==D.version||M!==o.toneMapping)&&(v.material.needsUpdate=!0,m=D,_=D.version,M=o.toneMapping),v.layers.enableAll(),S.unshift(v,v.geometry,v.material,0,0,null))}function A(S,x){S.getRGB(_c,Gx(o)),r.buffers.color.setClear(_c.r,_c.g,_c.b,x,d)}return{getClearColor:function(){return h},setClearColor:function(S,x=1){h.set(S),p=x,A(h,p)},getClearAlpha:function(){return p},setClearAlpha:function(S){p=S,A(h,p)},render:b}}function K2(o,t,i,r){const l=o.getParameter(o.MAX_VERTEX_ATTRIBS),c=r.isWebGL2?null:t.get("OES_vertex_array_object"),d=r.isWebGL2||c!==null,h={},p=S(null);let v=p,g=!1;function m(ie,$,X,Y,ee){let xe=!1;if(d){const fe=A(Y,X,$);v!==fe&&(v=fe,M(v.object)),xe=x(ie,Y,X,ee),xe&&z(ie,Y,X,ee)}else{const fe=$.wireframe===!0;(v.geometry!==Y.id||v.program!==X.id||v.wireframe!==fe)&&(v.geometry=Y.id,v.program=X.id,v.wireframe=fe,xe=!0)}ee!==null&&i.update(ee,o.ELEMENT_ARRAY_BUFFER),(xe||g)&&(g=!1,J(ie,$,X,Y),ee!==null&&o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,i.get(ee).buffer))}function _(){return r.isWebGL2?o.createVertexArray():c.createVertexArrayOES()}function M(ie){return r.isWebGL2?o.bindVertexArray(ie):c.bindVertexArrayOES(ie)}function b(ie){return r.isWebGL2?o.deleteVertexArray(ie):c.deleteVertexArrayOES(ie)}function A(ie,$,X){const Y=X.wireframe===!0;let ee=h[ie.id];ee===void 0&&(ee={},h[ie.id]=ee);let xe=ee[$.id];xe===void 0&&(xe={},ee[$.id]=xe);let fe=xe[Y];return fe===void 0&&(fe=S(_()),xe[Y]=fe),fe}function S(ie){const $=[],X=[],Y=[];for(let ee=0;ee<l;ee++)$[ee]=0,X[ee]=0,Y[ee]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:$,enabledAttributes:X,attributeDivisors:Y,object:ie,attributes:{},index:null}}function x(ie,$,X,Y){const ee=v.attributes,xe=$.attributes;let fe=0;const re=X.getAttributes();for(const se in re)if(re[se].location>=0){const L=ee[se];let K=xe[se];if(K===void 0&&(se==="instanceMatrix"&&ie.instanceMatrix&&(K=ie.instanceMatrix),se==="instanceColor"&&ie.instanceColor&&(K=ie.instanceColor)),L===void 0||L.attribute!==K||K&&L.data!==K.data)return!0;fe++}return v.attributesNum!==fe||v.index!==Y}function z(ie,$,X,Y){const ee={},xe=$.attributes;let fe=0;const re=X.getAttributes();for(const se in re)if(re[se].location>=0){let L=xe[se];L===void 0&&(se==="instanceMatrix"&&ie.instanceMatrix&&(L=ie.instanceMatrix),se==="instanceColor"&&ie.instanceColor&&(L=ie.instanceColor));const K={};K.attribute=L,L&&L.data&&(K.data=L.data),ee[se]=K,fe++}v.attributes=ee,v.attributesNum=fe,v.index=Y}function D(){const ie=v.newAttributes;for(let $=0,X=ie.length;$<X;$++)ie[$]=0}function O(ie){B(ie,0)}function B(ie,$){const X=v.newAttributes,Y=v.enabledAttributes,ee=v.attributeDivisors;X[ie]=1,Y[ie]===0&&(o.enableVertexAttribArray(ie),Y[ie]=1),ee[ie]!==$&&((r.isWebGL2?o:t.get("ANGLE_instanced_arrays"))[r.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](ie,$),ee[ie]=$)}function H(){const ie=v.newAttributes,$=v.enabledAttributes;for(let X=0,Y=$.length;X<Y;X++)$[X]!==ie[X]&&(o.disableVertexAttribArray(X),$[X]=0)}function C(ie,$,X,Y,ee,xe,fe){fe===!0?o.vertexAttribIPointer(ie,$,X,ee,xe):o.vertexAttribPointer(ie,$,X,Y,ee,xe)}function J(ie,$,X,Y){if(r.isWebGL2===!1&&(ie.isInstancedMesh||Y.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;D();const ee=Y.attributes,xe=X.getAttributes(),fe=$.defaultAttributeValues;for(const re in xe){const se=xe[re];if(se.location>=0){let Oe=ee[re];if(Oe===void 0&&(re==="instanceMatrix"&&ie.instanceMatrix&&(Oe=ie.instanceMatrix),re==="instanceColor"&&ie.instanceColor&&(Oe=ie.instanceColor)),Oe!==void 0){const L=Oe.normalized,K=Oe.itemSize,Te=i.get(Oe);if(Te===void 0)continue;const k=Te.buffer,pe=Te.type,be=Te.bytesPerElement,He=r.isWebGL2===!0&&(pe===o.INT||pe===o.UNSIGNED_INT||Oe.gpuType===Ex);if(Oe.isInterleavedBufferAttribute){const Ae=Oe.data,j=Ae.stride,Re=Oe.offset;if(Ae.isInstancedInterleavedBuffer){for(let Ue=0;Ue<se.locationSize;Ue++)B(se.location+Ue,Ae.meshPerAttribute);ie.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=Ae.meshPerAttribute*Ae.count)}else for(let Ue=0;Ue<se.locationSize;Ue++)O(se.location+Ue);o.bindBuffer(o.ARRAY_BUFFER,k);for(let Ue=0;Ue<se.locationSize;Ue++)C(se.location+Ue,K/se.locationSize,pe,L,j*be,(Re+K/se.locationSize*Ue)*be,He)}else{if(Oe.isInstancedBufferAttribute){for(let Ae=0;Ae<se.locationSize;Ae++)B(se.location+Ae,Oe.meshPerAttribute);ie.isInstancedMesh!==!0&&Y._maxInstanceCount===void 0&&(Y._maxInstanceCount=Oe.meshPerAttribute*Oe.count)}else for(let Ae=0;Ae<se.locationSize;Ae++)O(se.location+Ae);o.bindBuffer(o.ARRAY_BUFFER,k);for(let Ae=0;Ae<se.locationSize;Ae++)C(se.location+Ae,K/se.locationSize,pe,L,K*be,K/se.locationSize*Ae*be,He)}}else if(fe!==void 0){const L=fe[re];if(L!==void 0)switch(L.length){case 2:o.vertexAttrib2fv(se.location,L);break;case 3:o.vertexAttrib3fv(se.location,L);break;case 4:o.vertexAttrib4fv(se.location,L);break;default:o.vertexAttrib1fv(se.location,L)}}}}H()}function R(){oe();for(const ie in h){const $=h[ie];for(const X in $){const Y=$[X];for(const ee in Y)b(Y[ee].object),delete Y[ee];delete $[X]}delete h[ie]}}function N(ie){if(h[ie.id]===void 0)return;const $=h[ie.id];for(const X in $){const Y=$[X];for(const ee in Y)b(Y[ee].object),delete Y[ee];delete $[X]}delete h[ie.id]}function he(ie){for(const $ in h){const X=h[$];if(X[ie.id]===void 0)continue;const Y=X[ie.id];for(const ee in Y)b(Y[ee].object),delete Y[ee];delete X[ie.id]}}function oe(){W(),g=!0,v!==p&&(v=p,M(v.object))}function W(){p.geometry=null,p.program=null,p.wireframe=!1}return{setup:m,reset:oe,resetDefaultState:W,dispose:R,releaseStatesOfGeometry:N,releaseStatesOfProgram:he,initAttributes:D,enableAttribute:O,disableUnusedAttributes:H}}function J2(o,t,i,r){const l=r.isWebGL2;let c;function d(v){c=v}function h(v,g){o.drawArrays(c,v,g),i.update(g,c,1)}function p(v,g,m){if(m===0)return;let _,M;if(l)_=o,M="drawArraysInstanced";else if(_=t.get("ANGLE_instanced_arrays"),M="drawArraysInstancedANGLE",_===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}_[M](c,v,g,m),i.update(g,c,m)}this.setMode=d,this.render=h,this.renderInstances=p}function $2(o,t,i){let r;function l(){if(r!==void 0)return r;if(t.has("EXT_texture_filter_anisotropic")===!0){const C=t.get("EXT_texture_filter_anisotropic");r=o.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function c(C){if(C==="highp"){if(o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.HIGH_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&o.getShaderPrecisionFormat(o.VERTEX_SHADER,o.MEDIUM_FLOAT).precision>0&&o.getShaderPrecisionFormat(o.FRAGMENT_SHADER,o.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const d=typeof WebGL2RenderingContext<"u"&&o.constructor.name==="WebGL2RenderingContext";let h=i.precision!==void 0?i.precision:"highp";const p=c(h);p!==h&&(console.warn("THREE.WebGLRenderer:",h,"not supported, using",p,"instead."),h=p);const v=d||t.has("WEBGL_draw_buffers"),g=i.logarithmicDepthBuffer===!0,m=o.getParameter(o.MAX_TEXTURE_IMAGE_UNITS),_=o.getParameter(o.MAX_VERTEX_TEXTURE_IMAGE_UNITS),M=o.getParameter(o.MAX_TEXTURE_SIZE),b=o.getParameter(o.MAX_CUBE_MAP_TEXTURE_SIZE),A=o.getParameter(o.MAX_VERTEX_ATTRIBS),S=o.getParameter(o.MAX_VERTEX_UNIFORM_VECTORS),x=o.getParameter(o.MAX_VARYING_VECTORS),z=o.getParameter(o.MAX_FRAGMENT_UNIFORM_VECTORS),D=_>0,O=d||t.has("OES_texture_float"),B=D&&O,H=d?o.getParameter(o.MAX_SAMPLES):0;return{isWebGL2:d,drawBuffers:v,getMaxAnisotropy:l,getMaxPrecision:c,precision:h,logarithmicDepthBuffer:g,maxTextures:m,maxVertexTextures:_,maxTextureSize:M,maxCubemapSize:b,maxAttributes:A,maxVertexUniforms:S,maxVaryings:x,maxFragmentUniforms:z,vertexTextures:D,floatFragmentTextures:O,floatVertexTextures:B,maxSamples:H}}function ew(o){const t=this;let i=null,r=0,l=!1,c=!1;const d=new lr,h=new gt,p={value:null,needsUpdate:!1};this.uniform=p,this.numPlanes=0,this.numIntersection=0,this.init=function(m,_){const M=m.length!==0||_||r!==0||l;return l=_,r=m.length,M},this.beginShadows=function(){c=!0,g(null)},this.endShadows=function(){c=!1},this.setGlobalState=function(m,_){i=g(m,_,0)},this.setState=function(m,_,M){const b=m.clippingPlanes,A=m.clipIntersection,S=m.clipShadows,x=o.get(m);if(!l||b===null||b.length===0||c&&!S)c?g(null):v();else{const z=c?0:r,D=z*4;let O=x.clippingState||null;p.value=O,O=g(b,_,D,M);for(let B=0;B!==D;++B)O[B]=i[B];x.clippingState=O,this.numIntersection=A?this.numPlanes:0,this.numPlanes+=z}};function v(){p.value!==i&&(p.value=i,p.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function g(m,_,M,b){const A=m!==null?m.length:0;let S=null;if(A!==0){if(S=p.value,b!==!0||S===null){const x=M+A*4,z=_.matrixWorldInverse;h.getNormalMatrix(z),(S===null||S.length<x)&&(S=new Float32Array(x));for(let D=0,O=M;D!==A;++D,O+=4)d.copy(m[D]).applyMatrix4(z,h),d.normal.toArray(S,O),S[O+3]=d.constant}p.value=S,p.needsUpdate=!0}return t.numPlanes=A,t.numIntersection=0,S}}function tw(o){let t=new WeakMap;function i(d,h){return h===Oc?d.mapping=ho:h===cp&&(d.mapping=po),d}function r(d){if(d&&d.isTexture&&d.isRenderTargetTexture===!1){const h=d.mapping;if(h===Oc||h===cp)if(t.has(d)){const p=t.get(d).texture;return i(p,d.mapping)}else{const p=d.image;if(p&&p.height>0){const v=new mT(p.height/2);return v.fromEquirectangularTexture(o,d),t.set(d,v),d.addEventListener("dispose",l),i(v.texture,d.mapping)}else return null}}return d}function l(d){const h=d.target;h.removeEventListener("dispose",l);const p=t.get(h);p!==void 0&&(t.delete(h),p.dispose())}function c(){t=new WeakMap}return{get:r,dispose:c}}class Wx extends jx{constructor(t=-1,i=1,r=1,l=-1,c=.1,d=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=i,this.top=r,this.bottom=l,this.near=c,this.far=d,this.updateProjectionMatrix()}copy(t,i){return super.copy(t,i),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,i,r,l,c,d){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=i,this.view.offsetX=r,this.view.offsetY=l,this.view.width=c,this.view.height=d,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),i=(this.top-this.bottom)/(2*this.zoom),r=(this.right+this.left)/2,l=(this.top+this.bottom)/2;let c=r-t,d=r+t,h=l+i,p=l-i;if(this.view!==null&&this.view.enabled){const v=(this.right-this.left)/this.view.fullWidth/this.zoom,g=(this.top-this.bottom)/this.view.fullHeight/this.zoom;c+=v*this.view.offsetX,d=c+v*this.view.width,h-=g*this.view.offsetY,p=h-g*this.view.height}this.projectionMatrix.makeOrthographic(c,d,h,p,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const i=super.toJSON(t);return i.object.zoom=this.zoom,i.object.left=this.left,i.object.right=this.right,i.object.top=this.top,i.object.bottom=this.bottom,i.object.near=this.near,i.object.far=this.far,this.view!==null&&(i.object.view=Object.assign({},this.view)),i}}const uo=4,q_=[.125,.215,.35,.446,.526,.582],kr=20,Qd=new Wx,Y_=new Tt;let Kd=null;const jr=(1+Math.sqrt(5))/2,no=1/jr,Z_=[new te(1,1,1),new te(-1,1,1),new te(1,1,-1),new te(-1,1,-1),new te(0,jr,no),new te(0,jr,-no),new te(no,0,jr),new te(-no,0,jr),new te(jr,no,0),new te(-jr,no,0)];class Q_{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,i=0,r=.1,l=100){Kd=this._renderer.getRenderTarget(),this._setSize(256);const c=this._allocateTargets();return c.depthBuffer=!0,this._sceneToCubeUV(t,r,l,c),i>0&&this._blur(c,0,0,i),this._applyPMREM(c),this._cleanup(c),c}fromEquirectangular(t,i=null){return this._fromTexture(t,i)}fromCubemap(t,i=null){return this._fromTexture(t,i)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=$_(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=J_(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Kd),t.scissorTest=!1,yc(t,0,0,t.width,t.height)}_fromTexture(t,i){t.mapping===ho||t.mapping===po?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Kd=this._renderer.getRenderTarget();const r=i||this._allocateTargets();return this._textureToCubeUV(t,r),this._applyPMREM(r),this._cleanup(r),r}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),i=4*this._cubeSize,r={magFilter:xi,minFilter:xi,generateMipmaps:!1,type:mo,format:Ni,colorSpace:Ki,depthBuffer:!1},l=K_(t,i,r);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==i){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=K_(t,i,r);const{_lodMax:c}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=nw(c)),this._blurMaterial=iw(c,t,i)}return l}_compileMaterial(t){const i=new jt(this._lodPlanes[0],t);this._renderer.compile(i,Qd)}_sceneToCubeUV(t,i,r,l){const h=new oi(90,1,i,r),p=[1,-1,1,1,1,1],v=[1,1,1,-1,-1,-1],g=this._renderer,m=g.autoClear,_=g.toneMapping;g.getClearColor(Y_),g.toneMapping=cr,g.autoClear=!1;const M=new Bx({name:"PMREM.Background",side:Qn,depthWrite:!1,depthTest:!1}),b=new jt(new on,M);let A=!1;const S=t.background;S?S.isColor&&(M.color.copy(S),t.background=null,A=!0):(M.color.copy(Y_),A=!0);for(let x=0;x<6;x++){const z=x%3;z===0?(h.up.set(0,p[x],0),h.lookAt(v[x],0,0)):z===1?(h.up.set(0,0,p[x]),h.lookAt(0,v[x],0)):(h.up.set(0,p[x],0),h.lookAt(0,0,v[x]));const D=this._cubeSize;yc(l,z*D,x>2?D:0,D,D),g.setRenderTarget(l),A&&g.render(b,h),g.render(t,h)}b.geometry.dispose(),b.material.dispose(),g.toneMapping=_,g.autoClear=m,t.background=S}_textureToCubeUV(t,i){const r=this._renderer,l=t.mapping===ho||t.mapping===po;l?(this._cubemapMaterial===null&&(this._cubemapMaterial=$_()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=J_());const c=l?this._cubemapMaterial:this._equirectMaterial,d=new jt(this._lodPlanes[0],c),h=c.uniforms;h.envMap.value=t;const p=this._cubeSize;yc(i,0,0,3*p,2*p),r.setRenderTarget(i),r.render(d,Qd)}_applyPMREM(t){const i=this._renderer,r=i.autoClear;i.autoClear=!1;for(let l=1;l<this._lodPlanes.length;l++){const c=Math.sqrt(this._sigmas[l]*this._sigmas[l]-this._sigmas[l-1]*this._sigmas[l-1]),d=Z_[(l-1)%Z_.length];this._blur(t,l-1,l,c,d)}i.autoClear=r}_blur(t,i,r,l,c){const d=this._pingPongRenderTarget;this._halfBlur(t,d,i,r,l,"latitudinal",c),this._halfBlur(d,t,r,r,l,"longitudinal",c)}_halfBlur(t,i,r,l,c,d,h){const p=this._renderer,v=this._blurMaterial;d!=="latitudinal"&&d!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const g=3,m=new jt(this._lodPlanes[l],v),_=v.uniforms,M=this._sizeLods[r]-1,b=isFinite(c)?Math.PI/(2*M):2*Math.PI/(2*kr-1),A=c/b,S=isFinite(c)?1+Math.floor(g*A):kr;S>kr&&console.warn(`sigmaRadians, ${c}, is too large and will clip, as it requested ${S} samples when the maximum is set to ${kr}`);const x=[];let z=0;for(let C=0;C<kr;++C){const J=C/A,R=Math.exp(-J*J/2);x.push(R),C===0?z+=R:C<S&&(z+=2*R)}for(let C=0;C<x.length;C++)x[C]=x[C]/z;_.envMap.value=t.texture,_.samples.value=S,_.weights.value=x,_.latitudinal.value=d==="latitudinal",h&&(_.poleAxis.value=h);const{_lodMax:D}=this;_.dTheta.value=b,_.mipInt.value=D-r;const O=this._sizeLods[l],B=3*O*(l>D-uo?l-D+uo:0),H=4*(this._cubeSize-O);yc(i,B,H,3*O,2*O),p.setRenderTarget(i),p.render(m,Qd)}}function nw(o){const t=[],i=[],r=[];let l=o;const c=o-uo+1+q_.length;for(let d=0;d<c;d++){const h=Math.pow(2,l);i.push(h);let p=1/h;d>o-uo?p=q_[d-o+uo-1]:d===0&&(p=0),r.push(p);const v=1/(h-2),g=-v,m=1+v,_=[g,g,m,g,m,m,g,g,m,m,g,m],M=6,b=6,A=3,S=2,x=1,z=new Float32Array(A*b*M),D=new Float32Array(S*b*M),O=new Float32Array(x*b*M);for(let H=0;H<M;H++){const C=H%3*2/3-1,J=H>2?0:-1,R=[C,J,0,C+2/3,J,0,C+2/3,J+1,0,C,J,0,C+2/3,J+1,0,C,J+1,0];z.set(R,A*b*H),D.set(_,S*b*H);const N=[H,H,H,H,H,H];O.set(N,x*b*H)}const B=new Ca;B.setAttribute("position",new Oi(z,A)),B.setAttribute("uv",new Oi(D,S)),B.setAttribute("faceIndex",new Oi(O,x)),t.push(B),l>uo&&l--}return{lodPlanes:t,sizeLods:i,sigmas:r}}function K_(o,t,i){const r=new wa(o,t,i);return r.texture.mapping=Fc,r.texture.name="PMREM.cubeUv",r.scissorTest=!0,r}function yc(o,t,i,r,l){o.viewport.set(t,i,r,l),o.scissor.set(t,i,r,l)}function iw(o,t,i){const r=new Float32Array(kr),l=new te(0,1,0);return new Ra({name:"SphericalGaussianBlur",defines:{n:kr,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/i,CUBEUV_MAX_MIP:`${o}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:l}},vertexShader:Cp(),fragmentShader:`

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
		`,blending:Ta,depthTest:!1,depthWrite:!1})}function J_(){return new Ra({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Cp(),fragmentShader:`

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
		`,blending:Ta,depthTest:!1,depthWrite:!1})}function $_(){return new Ra({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Cp(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ta,depthTest:!1,depthWrite:!1})}function Cp(){return`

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
	`}function aw(o){let t=new WeakMap,i=null;function r(h){if(h&&h.isTexture){const p=h.mapping,v=p===Oc||p===cp,g=p===ho||p===po;if(v||g)if(h.isRenderTargetTexture&&h.needsPMREMUpdate===!0){h.needsPMREMUpdate=!1;let m=t.get(h);return i===null&&(i=new Q_(o)),m=v?i.fromEquirectangular(h,m):i.fromCubemap(h,m),t.set(h,m),m.texture}else{if(t.has(h))return t.get(h).texture;{const m=h.image;if(v&&m&&m.height>0||g&&m&&l(m)){i===null&&(i=new Q_(o));const _=v?i.fromEquirectangular(h):i.fromCubemap(h);return t.set(h,_),h.addEventListener("dispose",c),_.texture}else return null}}}return h}function l(h){let p=0;const v=6;for(let g=0;g<v;g++)h[g]!==void 0&&p++;return p===v}function c(h){const p=h.target;p.removeEventListener("dispose",c);const v=t.get(p);v!==void 0&&(t.delete(p),v.dispose())}function d(){t=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:r,dispose:d}}function rw(o){const t={};function i(r){if(t[r]!==void 0)return t[r];let l;switch(r){case"WEBGL_depth_texture":l=o.getExtension("WEBGL_depth_texture")||o.getExtension("MOZ_WEBGL_depth_texture")||o.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":l=o.getExtension("EXT_texture_filter_anisotropic")||o.getExtension("MOZ_EXT_texture_filter_anisotropic")||o.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":l=o.getExtension("WEBGL_compressed_texture_s3tc")||o.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":l=o.getExtension("WEBGL_compressed_texture_pvrtc")||o.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:l=o.getExtension(r)}return t[r]=l,l}return{has:function(r){return i(r)!==null},init:function(r){r.isWebGL2?i("EXT_color_buffer_float"):(i("WEBGL_depth_texture"),i("OES_texture_float"),i("OES_texture_half_float"),i("OES_texture_half_float_linear"),i("OES_standard_derivatives"),i("OES_element_index_uint"),i("OES_vertex_array_object"),i("ANGLE_instanced_arrays")),i("OES_texture_float_linear"),i("EXT_color_buffer_half_float"),i("WEBGL_multisampled_render_to_texture")},get:function(r){const l=i(r);return l===null&&console.warn("THREE.WebGLRenderer: "+r+" extension not supported."),l}}}function sw(o,t,i,r){const l={},c=new WeakMap;function d(m){const _=m.target;_.index!==null&&t.remove(_.index);for(const b in _.attributes)t.remove(_.attributes[b]);for(const b in _.morphAttributes){const A=_.morphAttributes[b];for(let S=0,x=A.length;S<x;S++)t.remove(A[S])}_.removeEventListener("dispose",d),delete l[_.id];const M=c.get(_);M&&(t.remove(M),c.delete(_)),r.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,i.memory.geometries--}function h(m,_){return l[_.id]===!0||(_.addEventListener("dispose",d),l[_.id]=!0,i.memory.geometries++),_}function p(m){const _=m.attributes;for(const b in _)t.update(_[b],o.ARRAY_BUFFER);const M=m.morphAttributes;for(const b in M){const A=M[b];for(let S=0,x=A.length;S<x;S++)t.update(A[S],o.ARRAY_BUFFER)}}function v(m){const _=[],M=m.index,b=m.attributes.position;let A=0;if(M!==null){const z=M.array;A=M.version;for(let D=0,O=z.length;D<O;D+=3){const B=z[D+0],H=z[D+1],C=z[D+2];_.push(B,H,H,C,C,B)}}else if(b!==void 0){const z=b.array;A=b.version;for(let D=0,O=z.length/3-1;D<O;D+=3){const B=D+0,H=D+1,C=D+2;_.push(B,H,H,C,C,B)}}else return;const S=new(Lx(_)?Hx:Fx)(_,1);S.version=A;const x=c.get(m);x&&t.remove(x),c.set(m,S)}function g(m){const _=c.get(m);if(_){const M=m.index;M!==null&&_.version<M.version&&v(m)}else v(m);return c.get(m)}return{get:h,update:p,getWireframeAttribute:g}}function ow(o,t,i,r){const l=r.isWebGL2;let c;function d(_){c=_}let h,p;function v(_){h=_.type,p=_.bytesPerElement}function g(_,M){o.drawElements(c,M,h,_*p),i.update(M,c,1)}function m(_,M,b){if(b===0)return;let A,S;if(l)A=o,S="drawElementsInstanced";else if(A=t.get("ANGLE_instanced_arrays"),S="drawElementsInstancedANGLE",A===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}A[S](c,M,h,_*p,b),i.update(M,c,b)}this.setMode=d,this.setIndex=v,this.render=g,this.renderInstances=m}function lw(o){const t={geometries:0,textures:0},i={frame:0,calls:0,triangles:0,points:0,lines:0};function r(c,d,h){switch(i.calls++,d){case o.TRIANGLES:i.triangles+=h*(c/3);break;case o.LINES:i.lines+=h*(c/2);break;case o.LINE_STRIP:i.lines+=h*(c-1);break;case o.LINE_LOOP:i.lines+=h*c;break;case o.POINTS:i.points+=h*c;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",d);break}}function l(){i.calls=0,i.triangles=0,i.points=0,i.lines=0}return{memory:t,render:i,programs:null,autoReset:!0,reset:l,update:r}}function uw(o,t){return o[0]-t[0]}function cw(o,t){return Math.abs(t[1])-Math.abs(o[1])}function fw(o,t,i){const r={},l=new Float32Array(8),c=new WeakMap,d=new Qt,h=[];for(let v=0;v<8;v++)h[v]=[v,0];function p(v,g,m){const _=v.morphTargetInfluences;if(t.isWebGL2===!0){const b=g.morphAttributes.position||g.morphAttributes.normal||g.morphAttributes.color,A=b!==void 0?b.length:0;let S=c.get(g);if(S===void 0||S.count!==A){let $=function(){W.dispose(),c.delete(g),g.removeEventListener("dispose",$)};var M=$;S!==void 0&&S.texture.dispose();const D=g.morphAttributes.position!==void 0,O=g.morphAttributes.normal!==void 0,B=g.morphAttributes.color!==void 0,H=g.morphAttributes.position||[],C=g.morphAttributes.normal||[],J=g.morphAttributes.color||[];let R=0;D===!0&&(R=1),O===!0&&(R=2),B===!0&&(R=3);let N=g.attributes.position.count*R,he=1;N>t.maxTextureSize&&(he=Math.ceil(N/t.maxTextureSize),N=t.maxTextureSize);const oe=new Float32Array(N*he*4*A),W=new Ox(oe,N,he,A);W.type=Ea,W.needsUpdate=!0;const ie=R*4;for(let X=0;X<A;X++){const Y=H[X],ee=C[X],xe=J[X],fe=N*he*4*X;for(let re=0;re<Y.count;re++){const se=re*ie;D===!0&&(d.fromBufferAttribute(Y,re),oe[fe+se+0]=d.x,oe[fe+se+1]=d.y,oe[fe+se+2]=d.z,oe[fe+se+3]=0),O===!0&&(d.fromBufferAttribute(ee,re),oe[fe+se+4]=d.x,oe[fe+se+5]=d.y,oe[fe+se+6]=d.z,oe[fe+se+7]=0),B===!0&&(d.fromBufferAttribute(xe,re),oe[fe+se+8]=d.x,oe[fe+se+9]=d.y,oe[fe+se+10]=d.z,oe[fe+se+11]=xe.itemSize===4?d.w:1)}}S={count:A,texture:W,size:new Qe(N,he)},c.set(g,S),g.addEventListener("dispose",$)}let x=0;for(let D=0;D<_.length;D++)x+=_[D];const z=g.morphTargetsRelative?1:1-x;m.getUniforms().setValue(o,"morphTargetBaseInfluence",z),m.getUniforms().setValue(o,"morphTargetInfluences",_),m.getUniforms().setValue(o,"morphTargetsTexture",S.texture,i),m.getUniforms().setValue(o,"morphTargetsTextureSize",S.size)}else{const b=_===void 0?0:_.length;let A=r[g.id];if(A===void 0||A.length!==b){A=[];for(let O=0;O<b;O++)A[O]=[O,0];r[g.id]=A}for(let O=0;O<b;O++){const B=A[O];B[0]=O,B[1]=_[O]}A.sort(cw);for(let O=0;O<8;O++)O<b&&A[O][1]?(h[O][0]=A[O][0],h[O][1]=A[O][1]):(h[O][0]=Number.MAX_SAFE_INTEGER,h[O][1]=0);h.sort(uw);const S=g.morphAttributes.position,x=g.morphAttributes.normal;let z=0;for(let O=0;O<8;O++){const B=h[O],H=B[0],C=B[1];H!==Number.MAX_SAFE_INTEGER&&C?(S&&g.getAttribute("morphTarget"+O)!==S[H]&&g.setAttribute("morphTarget"+O,S[H]),x&&g.getAttribute("morphNormal"+O)!==x[H]&&g.setAttribute("morphNormal"+O,x[H]),l[O]=C,z+=C):(S&&g.hasAttribute("morphTarget"+O)===!0&&g.deleteAttribute("morphTarget"+O),x&&g.hasAttribute("morphNormal"+O)===!0&&g.deleteAttribute("morphNormal"+O),l[O]=0)}const D=g.morphTargetsRelative?1:1-z;m.getUniforms().setValue(o,"morphTargetBaseInfluence",D),m.getUniforms().setValue(o,"morphTargetInfluences",l)}}return{update:p}}function hw(o,t,i,r){let l=new WeakMap;function c(p){const v=r.render.frame,g=p.geometry,m=t.get(p,g);if(l.get(m)!==v&&(t.update(m),l.set(m,v)),p.isInstancedMesh&&(p.hasEventListener("dispose",h)===!1&&p.addEventListener("dispose",h),l.get(p)!==v&&(i.update(p.instanceMatrix,o.ARRAY_BUFFER),p.instanceColor!==null&&i.update(p.instanceColor,o.ARRAY_BUFFER),l.set(p,v))),p.isSkinnedMesh){const _=p.skeleton;l.get(_)!==v&&(_.update(),l.set(_,v))}return m}function d(){l=new WeakMap}function h(p){const v=p.target;v.removeEventListener("dispose",h),i.remove(v.instanceMatrix),v.instanceColor!==null&&i.remove(v.instanceColor)}return{update:c,dispose:d}}const qx=new On,Yx=new Ox,Zx=new $1,Qx=new kx,ey=[],ty=[],ny=new Float32Array(16),iy=new Float32Array(9),ay=new Float32Array(4);function yo(o,t,i){const r=o[0];if(r<=0||r>0)return o;const l=t*i;let c=ey[l];if(c===void 0&&(c=new Float32Array(l),ey[l]=c),t!==0){r.toArray(c,0);for(let d=1,h=0;d!==t;++d)h+=i,o[d].toArray(c,h)}return c}function vn(o,t){if(o.length!==t.length)return!1;for(let i=0,r=o.length;i<r;i++)if(o[i]!==t[i])return!1;return!0}function _n(o,t){for(let i=0,r=t.length;i<r;i++)o[i]=t[i]}function Vc(o,t){let i=ty[t];i===void 0&&(i=new Int32Array(t),ty[t]=i);for(let r=0;r!==t;++r)i[r]=o.allocateTextureUnit();return i}function dw(o,t){const i=this.cache;i[0]!==t&&(o.uniform1f(this.addr,t),i[0]=t)}function pw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y)&&(o.uniform2f(this.addr,t.x,t.y),i[0]=t.x,i[1]=t.y);else{if(vn(i,t))return;o.uniform2fv(this.addr,t),_n(i,t)}}function mw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z)&&(o.uniform3f(this.addr,t.x,t.y,t.z),i[0]=t.x,i[1]=t.y,i[2]=t.z);else if(t.r!==void 0)(i[0]!==t.r||i[1]!==t.g||i[2]!==t.b)&&(o.uniform3f(this.addr,t.r,t.g,t.b),i[0]=t.r,i[1]=t.g,i[2]=t.b);else{if(vn(i,t))return;o.uniform3fv(this.addr,t),_n(i,t)}}function gw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z||i[3]!==t.w)&&(o.uniform4f(this.addr,t.x,t.y,t.z,t.w),i[0]=t.x,i[1]=t.y,i[2]=t.z,i[3]=t.w);else{if(vn(i,t))return;o.uniform4fv(this.addr,t),_n(i,t)}}function vw(o,t){const i=this.cache,r=t.elements;if(r===void 0){if(vn(i,t))return;o.uniformMatrix2fv(this.addr,!1,t),_n(i,t)}else{if(vn(i,r))return;ay.set(r),o.uniformMatrix2fv(this.addr,!1,ay),_n(i,r)}}function _w(o,t){const i=this.cache,r=t.elements;if(r===void 0){if(vn(i,t))return;o.uniformMatrix3fv(this.addr,!1,t),_n(i,t)}else{if(vn(i,r))return;iy.set(r),o.uniformMatrix3fv(this.addr,!1,iy),_n(i,r)}}function yw(o,t){const i=this.cache,r=t.elements;if(r===void 0){if(vn(i,t))return;o.uniformMatrix4fv(this.addr,!1,t),_n(i,t)}else{if(vn(i,r))return;ny.set(r),o.uniformMatrix4fv(this.addr,!1,ny),_n(i,r)}}function xw(o,t){const i=this.cache;i[0]!==t&&(o.uniform1i(this.addr,t),i[0]=t)}function Sw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y)&&(o.uniform2i(this.addr,t.x,t.y),i[0]=t.x,i[1]=t.y);else{if(vn(i,t))return;o.uniform2iv(this.addr,t),_n(i,t)}}function Mw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z)&&(o.uniform3i(this.addr,t.x,t.y,t.z),i[0]=t.x,i[1]=t.y,i[2]=t.z);else{if(vn(i,t))return;o.uniform3iv(this.addr,t),_n(i,t)}}function Ew(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z||i[3]!==t.w)&&(o.uniform4i(this.addr,t.x,t.y,t.z,t.w),i[0]=t.x,i[1]=t.y,i[2]=t.z,i[3]=t.w);else{if(vn(i,t))return;o.uniform4iv(this.addr,t),_n(i,t)}}function bw(o,t){const i=this.cache;i[0]!==t&&(o.uniform1ui(this.addr,t),i[0]=t)}function Tw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y)&&(o.uniform2ui(this.addr,t.x,t.y),i[0]=t.x,i[1]=t.y);else{if(vn(i,t))return;o.uniform2uiv(this.addr,t),_n(i,t)}}function Aw(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z)&&(o.uniform3ui(this.addr,t.x,t.y,t.z),i[0]=t.x,i[1]=t.y,i[2]=t.z);else{if(vn(i,t))return;o.uniform3uiv(this.addr,t),_n(i,t)}}function ww(o,t){const i=this.cache;if(t.x!==void 0)(i[0]!==t.x||i[1]!==t.y||i[2]!==t.z||i[3]!==t.w)&&(o.uniform4ui(this.addr,t.x,t.y,t.z,t.w),i[0]=t.x,i[1]=t.y,i[2]=t.z,i[3]=t.w);else{if(vn(i,t))return;o.uniform4uiv(this.addr,t),_n(i,t)}}function Rw(o,t,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(o.uniform1i(this.addr,l),r[0]=l),i.setTexture2D(t||qx,l)}function Cw(o,t,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(o.uniform1i(this.addr,l),r[0]=l),i.setTexture3D(t||Zx,l)}function Dw(o,t,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(o.uniform1i(this.addr,l),r[0]=l),i.setTextureCube(t||Qx,l)}function Lw(o,t,i){const r=this.cache,l=i.allocateTextureUnit();r[0]!==l&&(o.uniform1i(this.addr,l),r[0]=l),i.setTexture2DArray(t||Yx,l)}function Uw(o){switch(o){case 5126:return dw;case 35664:return pw;case 35665:return mw;case 35666:return gw;case 35674:return vw;case 35675:return _w;case 35676:return yw;case 5124:case 35670:return xw;case 35667:case 35671:return Sw;case 35668:case 35672:return Mw;case 35669:case 35673:return Ew;case 5125:return bw;case 36294:return Tw;case 36295:return Aw;case 36296:return ww;case 35678:case 36198:case 36298:case 36306:case 35682:return Rw;case 35679:case 36299:case 36307:return Cw;case 35680:case 36300:case 36308:case 36293:return Dw;case 36289:case 36303:case 36311:case 36292:return Lw}}function Nw(o,t){o.uniform1fv(this.addr,t)}function Ow(o,t){const i=yo(t,this.size,2);o.uniform2fv(this.addr,i)}function Pw(o,t){const i=yo(t,this.size,3);o.uniform3fv(this.addr,i)}function zw(o,t){const i=yo(t,this.size,4);o.uniform4fv(this.addr,i)}function Iw(o,t){const i=yo(t,this.size,4);o.uniformMatrix2fv(this.addr,!1,i)}function Bw(o,t){const i=yo(t,this.size,9);o.uniformMatrix3fv(this.addr,!1,i)}function Fw(o,t){const i=yo(t,this.size,16);o.uniformMatrix4fv(this.addr,!1,i)}function Hw(o,t){o.uniform1iv(this.addr,t)}function Gw(o,t){o.uniform2iv(this.addr,t)}function Vw(o,t){o.uniform3iv(this.addr,t)}function jw(o,t){o.uniform4iv(this.addr,t)}function kw(o,t){o.uniform1uiv(this.addr,t)}function Xw(o,t){o.uniform2uiv(this.addr,t)}function Ww(o,t){o.uniform3uiv(this.addr,t)}function qw(o,t){o.uniform4uiv(this.addr,t)}function Yw(o,t,i){const r=this.cache,l=t.length,c=Vc(i,l);vn(r,c)||(o.uniform1iv(this.addr,c),_n(r,c));for(let d=0;d!==l;++d)i.setTexture2D(t[d]||qx,c[d])}function Zw(o,t,i){const r=this.cache,l=t.length,c=Vc(i,l);vn(r,c)||(o.uniform1iv(this.addr,c),_n(r,c));for(let d=0;d!==l;++d)i.setTexture3D(t[d]||Zx,c[d])}function Qw(o,t,i){const r=this.cache,l=t.length,c=Vc(i,l);vn(r,c)||(o.uniform1iv(this.addr,c),_n(r,c));for(let d=0;d!==l;++d)i.setTextureCube(t[d]||Qx,c[d])}function Kw(o,t,i){const r=this.cache,l=t.length,c=Vc(i,l);vn(r,c)||(o.uniform1iv(this.addr,c),_n(r,c));for(let d=0;d!==l;++d)i.setTexture2DArray(t[d]||Yx,c[d])}function Jw(o){switch(o){case 5126:return Nw;case 35664:return Ow;case 35665:return Pw;case 35666:return zw;case 35674:return Iw;case 35675:return Bw;case 35676:return Fw;case 5124:case 35670:return Hw;case 35667:case 35671:return Gw;case 35668:case 35672:return Vw;case 35669:case 35673:return jw;case 5125:return kw;case 36294:return Xw;case 36295:return Ww;case 36296:return qw;case 35678:case 36198:case 36298:case 36306:case 35682:return Yw;case 35679:case 36299:case 36307:return Zw;case 35680:case 36300:case 36308:case 36293:return Qw;case 36289:case 36303:case 36311:case 36292:return Kw}}class $w{constructor(t,i,r){this.id=t,this.addr=r,this.cache=[],this.setValue=Uw(i.type)}}class eR{constructor(t,i,r){this.id=t,this.addr=r,this.cache=[],this.size=i.size,this.setValue=Jw(i.type)}}class tR{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,i,r){const l=this.seq;for(let c=0,d=l.length;c!==d;++c){const h=l[c];h.setValue(t,i[h.id],r)}}}const Jd=/(\w+)(\])?(\[|\.)?/g;function ry(o,t){o.seq.push(t),o.map[t.id]=t}function nR(o,t,i){const r=o.name,l=r.length;for(Jd.lastIndex=0;;){const c=Jd.exec(r),d=Jd.lastIndex;let h=c[1];const p=c[2]==="]",v=c[3];if(p&&(h=h|0),v===void 0||v==="["&&d+2===l){ry(i,v===void 0?new $w(h,o,t):new eR(h,o,t));break}else{let m=i.map[h];m===void 0&&(m=new tR(h),ry(i,m)),i=m}}}class Cc{constructor(t,i){this.seq=[],this.map={};const r=t.getProgramParameter(i,t.ACTIVE_UNIFORMS);for(let l=0;l<r;++l){const c=t.getActiveUniform(i,l),d=t.getUniformLocation(i,c.name);nR(c,d,this)}}setValue(t,i,r,l){const c=this.map[i];c!==void 0&&c.setValue(t,r,l)}setOptional(t,i,r){const l=i[r];l!==void 0&&this.setValue(t,r,l)}static upload(t,i,r,l){for(let c=0,d=i.length;c!==d;++c){const h=i[c],p=r[h.id];p.needsUpdate!==!1&&h.setValue(t,p.value,l)}}static seqWithValue(t,i){const r=[];for(let l=0,c=t.length;l!==c;++l){const d=t[l];d.id in i&&r.push(d)}return r}}function sy(o,t,i){const r=o.createShader(t);return o.shaderSource(r,i),o.compileShader(r),r}let iR=0;function aR(o,t){const i=o.split(`
`),r=[],l=Math.max(t-6,0),c=Math.min(t+6,i.length);for(let d=l;d<c;d++){const h=d+1;r.push(`${h===t?">":" "} ${h}: ${i[d]}`)}return r.join(`
`)}function rR(o){switch(o){case Ki:return["Linear","( value )"];case Zt:return["sRGB","( value )"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",o),["Linear","( value )"]}}function oy(o,t,i){const r=o.getShaderParameter(t,o.COMPILE_STATUS),l=o.getShaderInfoLog(t).trim();if(r&&l==="")return"";const c=/ERROR: 0:(\d+)/.exec(l);if(c){const d=parseInt(c[1]);return i.toUpperCase()+`

`+l+`

`+aR(o.getShaderSource(t),d)}else return l}function sR(o,t){const i=rR(t);return"vec4 "+o+"( vec4 value ) { return LinearTo"+i[0]+i[1]+"; }"}function oR(o,t){let i;switch(t){case p1:i="Linear";break;case m1:i="Reinhard";break;case g1:i="OptimizedCineon";break;case v1:i="ACESFilmic";break;case _1:i="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),i="Linear"}return"vec3 "+o+"( vec3 color ) { return "+i+"ToneMapping( color ); }"}function lR(o){return[o.extensionDerivatives||o.envMapCubeUVHeight||o.bumpMap||o.normalMapTangentSpace||o.clearcoatNormalMap||o.flatShading||o.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(o.extensionFragDepth||o.logarithmicDepthBuffer)&&o.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",o.extensionDrawBuffers&&o.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(o.extensionShaderTextureLOD||o.envMap||o.transmission)&&o.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Ml).join(`
`)}function uR(o){const t=[];for(const i in o){const r=o[i];r!==!1&&t.push("#define "+i+" "+r)}return t.join(`
`)}function cR(o,t){const i={},r=o.getProgramParameter(t,o.ACTIVE_ATTRIBUTES);for(let l=0;l<r;l++){const c=o.getActiveAttrib(t,l),d=c.name;let h=1;c.type===o.FLOAT_MAT2&&(h=2),c.type===o.FLOAT_MAT3&&(h=3),c.type===o.FLOAT_MAT4&&(h=4),i[d]={type:c.type,location:o.getAttribLocation(t,d),locationSize:h}}return i}function Ml(o){return o!==""}function ly(o,t){const i=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return o.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,i).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function uy(o,t){return o.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const fR=/^[ \t]*#include +<([\w\d./]+)>/gm;function vp(o){return o.replace(fR,dR)}const hR=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function dR(o,t){let i=ft[t];if(i===void 0){const r=hR.get(t);if(r!==void 0)i=ft[r],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,r);else throw new Error("Can not resolve #include <"+t+">")}return vp(i)}const pR=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function cy(o){return o.replace(pR,mR)}function mR(o,t,i,r){let l="";for(let c=parseInt(t);c<parseInt(i);c++)l+=r.replace(/\[\s*i\s*\]/g,"[ "+c+" ]").replace(/UNROLLED_LOOP_INDEX/g,c);return l}function fy(o){let t="precision "+o.precision+` float;
precision `+o.precision+" int;";return o.precision==="highp"?t+=`
#define HIGH_PRECISION`:o.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:o.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function gR(o){let t="SHADOWMAP_TYPE_BASIC";return o.shadowMapType===_x?t="SHADOWMAP_TYPE_PCF":o.shadowMapType===Wb?t="SHADOWMAP_TYPE_PCF_SOFT":o.shadowMapType===Sa&&(t="SHADOWMAP_TYPE_VSM"),t}function vR(o){let t="ENVMAP_TYPE_CUBE";if(o.envMap)switch(o.envMapMode){case ho:case po:t="ENVMAP_TYPE_CUBE";break;case Fc:t="ENVMAP_TYPE_CUBE_UV";break}return t}function _R(o){let t="ENVMAP_MODE_REFLECTION";if(o.envMap)switch(o.envMapMode){case po:t="ENVMAP_MODE_REFRACTION";break}return t}function yR(o){let t="ENVMAP_BLENDING_NONE";if(o.envMap)switch(o.combine){case Sx:t="ENVMAP_BLENDING_MULTIPLY";break;case h1:t="ENVMAP_BLENDING_MIX";break;case d1:t="ENVMAP_BLENDING_ADD";break}return t}function xR(o){const t=o.envMapCubeUVHeight;if(t===null)return null;const i=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,i),112)),texelHeight:r,maxMip:i}}function SR(o,t,i,r){const l=o.getContext(),c=i.defines;let d=i.vertexShader,h=i.fragmentShader;const p=gR(i),v=vR(i),g=_R(i),m=yR(i),_=xR(i),M=i.isWebGL2?"":lR(i),b=uR(c),A=l.createProgram();let S,x,z=i.glslVersion?"#version "+i.glslVersion+`
`:"";i.isRawShaderMaterial?(S=["#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,b].filter(Ml).join(`
`),S.length>0&&(S+=`
`),x=[M,"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,b].filter(Ml).join(`
`),x.length>0&&(x+=`
`)):(S=[fy(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,b,i.instancing?"#define USE_INSTANCING":"",i.instancingColor?"#define USE_INSTANCING_COLOR":"",i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+g:"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.displacementMap?"#define USE_DISPLACEMENTMAP":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.mapUv?"#define MAP_UV "+i.mapUv:"",i.alphaMapUv?"#define ALPHAMAP_UV "+i.alphaMapUv:"",i.lightMapUv?"#define LIGHTMAP_UV "+i.lightMapUv:"",i.aoMapUv?"#define AOMAP_UV "+i.aoMapUv:"",i.emissiveMapUv?"#define EMISSIVEMAP_UV "+i.emissiveMapUv:"",i.bumpMapUv?"#define BUMPMAP_UV "+i.bumpMapUv:"",i.normalMapUv?"#define NORMALMAP_UV "+i.normalMapUv:"",i.displacementMapUv?"#define DISPLACEMENTMAP_UV "+i.displacementMapUv:"",i.metalnessMapUv?"#define METALNESSMAP_UV "+i.metalnessMapUv:"",i.roughnessMapUv?"#define ROUGHNESSMAP_UV "+i.roughnessMapUv:"",i.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+i.anisotropyMapUv:"",i.clearcoatMapUv?"#define CLEARCOATMAP_UV "+i.clearcoatMapUv:"",i.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+i.clearcoatNormalMapUv:"",i.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+i.clearcoatRoughnessMapUv:"",i.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+i.iridescenceMapUv:"",i.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+i.iridescenceThicknessMapUv:"",i.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+i.sheenColorMapUv:"",i.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+i.sheenRoughnessMapUv:"",i.specularMapUv?"#define SPECULARMAP_UV "+i.specularMapUv:"",i.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+i.specularColorMapUv:"",i.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+i.specularIntensityMapUv:"",i.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+i.transmissionMapUv:"",i.thicknessMapUv?"#define THICKNESSMAP_UV "+i.thicknessMapUv:"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.flatShading?"#define FLAT_SHADED":"",i.skinning?"#define USE_SKINNING":"",i.morphTargets?"#define USE_MORPHTARGETS":"",i.morphNormals&&i.flatShading===!1?"#define USE_MORPHNORMALS":"",i.morphColors&&i.isWebGL2?"#define USE_MORPHCOLORS":"",i.morphTargetsCount>0&&i.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",i.morphTargetsCount>0&&i.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+i.morphTextureStride:"",i.morphTargetsCount>0&&i.isWebGL2?"#define MORPHTARGETS_COUNT "+i.morphTargetsCount:"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+p:"",i.sizeAttenuation?"#define USE_SIZEATTENUATION":"",i.useLegacyLights?"#define LEGACY_LIGHTS":"",i.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",i.logarithmicDepthBuffer&&i.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ml).join(`
`),x=[M,fy(i),"#define SHADER_TYPE "+i.shaderType,"#define SHADER_NAME "+i.shaderName,b,i.useFog&&i.fog?"#define USE_FOG":"",i.useFog&&i.fogExp2?"#define FOG_EXP2":"",i.map?"#define USE_MAP":"",i.matcap?"#define USE_MATCAP":"",i.envMap?"#define USE_ENVMAP":"",i.envMap?"#define "+v:"",i.envMap?"#define "+g:"",i.envMap?"#define "+m:"",_?"#define CUBEUV_TEXEL_WIDTH "+_.texelWidth:"",_?"#define CUBEUV_TEXEL_HEIGHT "+_.texelHeight:"",_?"#define CUBEUV_MAX_MIP "+_.maxMip+".0":"",i.lightMap?"#define USE_LIGHTMAP":"",i.aoMap?"#define USE_AOMAP":"",i.bumpMap?"#define USE_BUMPMAP":"",i.normalMap?"#define USE_NORMALMAP":"",i.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",i.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",i.emissiveMap?"#define USE_EMISSIVEMAP":"",i.anisotropy?"#define USE_ANISOTROPY":"",i.anisotropyMap?"#define USE_ANISOTROPYMAP":"",i.clearcoat?"#define USE_CLEARCOAT":"",i.clearcoatMap?"#define USE_CLEARCOATMAP":"",i.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",i.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",i.iridescence?"#define USE_IRIDESCENCE":"",i.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",i.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",i.specularMap?"#define USE_SPECULARMAP":"",i.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",i.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",i.roughnessMap?"#define USE_ROUGHNESSMAP":"",i.metalnessMap?"#define USE_METALNESSMAP":"",i.alphaMap?"#define USE_ALPHAMAP":"",i.alphaTest?"#define USE_ALPHATEST":"",i.alphaHash?"#define USE_ALPHAHASH":"",i.sheen?"#define USE_SHEEN":"",i.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",i.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",i.transmission?"#define USE_TRANSMISSION":"",i.transmissionMap?"#define USE_TRANSMISSIONMAP":"",i.thicknessMap?"#define USE_THICKNESSMAP":"",i.vertexTangents&&i.flatShading===!1?"#define USE_TANGENT":"",i.vertexColors||i.instancingColor?"#define USE_COLOR":"",i.vertexAlphas?"#define USE_COLOR_ALPHA":"",i.vertexUv1s?"#define USE_UV1":"",i.vertexUv2s?"#define USE_UV2":"",i.vertexUv3s?"#define USE_UV3":"",i.pointsUvs?"#define USE_POINTS_UV":"",i.gradientMap?"#define USE_GRADIENTMAP":"",i.flatShading?"#define FLAT_SHADED":"",i.doubleSided?"#define DOUBLE_SIDED":"",i.flipSided?"#define FLIP_SIDED":"",i.shadowMapEnabled?"#define USE_SHADOWMAP":"",i.shadowMapEnabled?"#define "+p:"",i.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",i.useLegacyLights?"#define LEGACY_LIGHTS":"",i.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",i.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",i.logarithmicDepthBuffer&&i.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",i.toneMapping!==cr?"#define TONE_MAPPING":"",i.toneMapping!==cr?ft.tonemapping_pars_fragment:"",i.toneMapping!==cr?oR("toneMapping",i.toneMapping):"",i.dithering?"#define DITHERING":"",i.opaque?"#define OPAQUE":"",ft.colorspace_pars_fragment,sR("linearToOutputTexel",i.outputColorSpace),i.useDepthPacking?"#define DEPTH_PACKING "+i.depthPacking:"",`
`].filter(Ml).join(`
`)),d=vp(d),d=ly(d,i),d=uy(d,i),h=vp(h),h=ly(h,i),h=uy(h,i),d=cy(d),h=cy(h),i.isWebGL2&&i.isRawShaderMaterial!==!0&&(z=`#version 300 es
`,S=["precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+S,x=["#define varying in",i.glslVersion===L_?"":"layout(location = 0) out highp vec4 pc_fragColor;",i.glslVersion===L_?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);const D=z+S+d,O=z+x+h,B=sy(l,l.VERTEX_SHADER,D),H=sy(l,l.FRAGMENT_SHADER,O);if(l.attachShader(A,B),l.attachShader(A,H),i.index0AttributeName!==void 0?l.bindAttribLocation(A,0,i.index0AttributeName):i.morphTargets===!0&&l.bindAttribLocation(A,0,"position"),l.linkProgram(A),o.debug.checkShaderErrors){const R=l.getProgramInfoLog(A).trim(),N=l.getShaderInfoLog(B).trim(),he=l.getShaderInfoLog(H).trim();let oe=!0,W=!0;if(l.getProgramParameter(A,l.LINK_STATUS)===!1)if(oe=!1,typeof o.debug.onShaderError=="function")o.debug.onShaderError(l,A,B,H);else{const ie=oy(l,B,"vertex"),$=oy(l,H,"fragment");console.error("THREE.WebGLProgram: Shader Error "+l.getError()+" - VALIDATE_STATUS "+l.getProgramParameter(A,l.VALIDATE_STATUS)+`

Program Info Log: `+R+`
`+ie+`
`+$)}else R!==""?console.warn("THREE.WebGLProgram: Program Info Log:",R):(N===""||he==="")&&(W=!1);W&&(this.diagnostics={runnable:oe,programLog:R,vertexShader:{log:N,prefix:S},fragmentShader:{log:he,prefix:x}})}l.deleteShader(B),l.deleteShader(H);let C;this.getUniforms=function(){return C===void 0&&(C=new Cc(l,A)),C};let J;return this.getAttributes=function(){return J===void 0&&(J=cR(l,A)),J},this.destroy=function(){r.releaseStatesOfProgram(this),l.deleteProgram(A),this.program=void 0},this.type=i.shaderType,this.name=i.shaderName,this.id=iR++,this.cacheKey=t,this.usedTimes=1,this.program=A,this.vertexShader=B,this.fragmentShader=H,this}let MR=0;class ER{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const i=t.vertexShader,r=t.fragmentShader,l=this._getShaderStage(i),c=this._getShaderStage(r),d=this._getShaderCacheForMaterial(t);return d.has(l)===!1&&(d.add(l),l.usedTimes++),d.has(c)===!1&&(d.add(c),c.usedTimes++),this}remove(t){const i=this.materialCache.get(t);for(const r of i)r.usedTimes--,r.usedTimes===0&&this.shaderCache.delete(r.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const i=this.materialCache;let r=i.get(t);return r===void 0&&(r=new Set,i.set(t,r)),r}_getShaderStage(t){const i=this.shaderCache;let r=i.get(t);return r===void 0&&(r=new bR(t),i.set(t,r)),r}}class bR{constructor(t){this.id=MR++,this.code=t,this.usedTimes=0}}function TR(o,t,i,r,l,c,d){const h=new zx,p=new ER,v=[],g=l.isWebGL2,m=l.logarithmicDepthBuffer,_=l.vertexTextures;let M=l.precision;const b={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function A(R){return R===0?"uv":`uv${R}`}function S(R,N,he,oe,W){const ie=oe.fog,$=W.geometry,X=R.isMeshStandardMaterial?oe.environment:null,Y=(R.isMeshStandardMaterial?i:t).get(R.envMap||X),ee=Y&&Y.mapping===Fc?Y.image.height:null,xe=b[R.type];R.precision!==null&&(M=l.getMaxPrecision(R.precision),M!==R.precision&&console.warn("THREE.WebGLProgram.getParameters:",R.precision,"not supported, using",M,"instead."));const fe=$.morphAttributes.position||$.morphAttributes.normal||$.morphAttributes.color,re=fe!==void 0?fe.length:0;let se=0;$.morphAttributes.position!==void 0&&(se=1),$.morphAttributes.normal!==void 0&&(se=2),$.morphAttributes.color!==void 0&&(se=3);let Oe,L,K,Te;if(xe){const wt=Yi[xe];Oe=wt.vertexShader,L=wt.fragmentShader}else Oe=R.vertexShader,L=R.fragmentShader,p.update(R),K=p.getVertexShaderID(R),Te=p.getFragmentShaderID(R);const k=o.getRenderTarget(),pe=W.isInstancedMesh===!0,be=!!R.map,He=!!R.matcap,Ae=!!Y,j=!!R.aoMap,Re=!!R.lightMap,Ue=!!R.bumpMap,_e=!!R.normalMap,De=!!R.displacementMap,Ke=!!R.emissiveMap,Be=!!R.metalnessMap,$e=!!R.roughnessMap,ht=R.anisotropy>0,Pt=R.clearcoat>0,Kt=R.iridescence>0,P=R.sheen>0,w=R.transmission>0,de=ht&&!!R.anisotropyMap,Ne=Pt&&!!R.clearcoatMap,Ce=Pt&&!!R.clearcoatNormalMap,Pe=Pt&&!!R.clearcoatRoughnessMap,qe=Kt&&!!R.iridescenceMap,ze=Kt&&!!R.iridescenceThicknessMap,me=P&&!!R.sheenColorMap,F=P&&!!R.sheenRoughnessMap,we=!!R.specularMap,je=!!R.specularColorMap,Fe=!!R.specularIntensityMap,Ve=w&&!!R.transmissionMap,rt=w&&!!R.thicknessMap,vt=!!R.gradientMap,V=!!R.alphaMap,ke=R.alphaTest>0,ge=!!R.alphaHash,Le=!!R.extensions,Ie=!!$.attributes.uv1,dt=!!$.attributes.uv2,Et=!!$.attributes.uv3;let zt=cr;return R.toneMapped&&(k===null||k.isXRRenderTarget===!0)&&(zt=o.toneMapping),{isWebGL2:g,shaderID:xe,shaderType:R.type,shaderName:R.name,vertexShader:Oe,fragmentShader:L,defines:R.defines,customVertexShaderID:K,customFragmentShaderID:Te,isRawShaderMaterial:R.isRawShaderMaterial===!0,glslVersion:R.glslVersion,precision:M,instancing:pe,instancingColor:pe&&W.instanceColor!==null,supportsVertexTextures:_,outputColorSpace:k===null?o.outputColorSpace:k.isXRRenderTarget===!0?k.texture.colorSpace:Ki,map:be,matcap:He,envMap:Ae,envMapMode:Ae&&Y.mapping,envMapCubeUVHeight:ee,aoMap:j,lightMap:Re,bumpMap:Ue,normalMap:_e,displacementMap:_&&De,emissiveMap:Ke,normalMapObjectSpace:_e&&R.normalMapType===L1,normalMapTangentSpace:_e&&R.normalMapType===Dx,metalnessMap:Be,roughnessMap:$e,anisotropy:ht,anisotropyMap:de,clearcoat:Pt,clearcoatMap:Ne,clearcoatNormalMap:Ce,clearcoatRoughnessMap:Pe,iridescence:Kt,iridescenceMap:qe,iridescenceThicknessMap:ze,sheen:P,sheenColorMap:me,sheenRoughnessMap:F,specularMap:we,specularColorMap:je,specularIntensityMap:Fe,transmission:w,transmissionMap:Ve,thicknessMap:rt,gradientMap:vt,opaque:R.transparent===!1&&R.blending===co,alphaMap:V,alphaTest:ke,alphaHash:ge,combine:R.combine,mapUv:be&&A(R.map.channel),aoMapUv:j&&A(R.aoMap.channel),lightMapUv:Re&&A(R.lightMap.channel),bumpMapUv:Ue&&A(R.bumpMap.channel),normalMapUv:_e&&A(R.normalMap.channel),displacementMapUv:De&&A(R.displacementMap.channel),emissiveMapUv:Ke&&A(R.emissiveMap.channel),metalnessMapUv:Be&&A(R.metalnessMap.channel),roughnessMapUv:$e&&A(R.roughnessMap.channel),anisotropyMapUv:de&&A(R.anisotropyMap.channel),clearcoatMapUv:Ne&&A(R.clearcoatMap.channel),clearcoatNormalMapUv:Ce&&A(R.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Pe&&A(R.clearcoatRoughnessMap.channel),iridescenceMapUv:qe&&A(R.iridescenceMap.channel),iridescenceThicknessMapUv:ze&&A(R.iridescenceThicknessMap.channel),sheenColorMapUv:me&&A(R.sheenColorMap.channel),sheenRoughnessMapUv:F&&A(R.sheenRoughnessMap.channel),specularMapUv:we&&A(R.specularMap.channel),specularColorMapUv:je&&A(R.specularColorMap.channel),specularIntensityMapUv:Fe&&A(R.specularIntensityMap.channel),transmissionMapUv:Ve&&A(R.transmissionMap.channel),thicknessMapUv:rt&&A(R.thicknessMap.channel),alphaMapUv:V&&A(R.alphaMap.channel),vertexTangents:!!$.attributes.tangent&&(_e||ht),vertexColors:R.vertexColors,vertexAlphas:R.vertexColors===!0&&!!$.attributes.color&&$.attributes.color.itemSize===4,vertexUv1s:Ie,vertexUv2s:dt,vertexUv3s:Et,pointsUvs:W.isPoints===!0&&!!$.attributes.uv&&(be||V),fog:!!ie,useFog:R.fog===!0,fogExp2:ie&&ie.isFogExp2,flatShading:R.flatShading===!0,sizeAttenuation:R.sizeAttenuation===!0,logarithmicDepthBuffer:m,skinning:W.isSkinnedMesh===!0,morphTargets:$.morphAttributes.position!==void 0,morphNormals:$.morphAttributes.normal!==void 0,morphColors:$.morphAttributes.color!==void 0,morphTargetsCount:re,morphTextureStride:se,numDirLights:N.directional.length,numPointLights:N.point.length,numSpotLights:N.spot.length,numSpotLightMaps:N.spotLightMap.length,numRectAreaLights:N.rectArea.length,numHemiLights:N.hemi.length,numDirLightShadows:N.directionalShadowMap.length,numPointLightShadows:N.pointShadowMap.length,numSpotLightShadows:N.spotShadowMap.length,numSpotLightShadowsWithMaps:N.numSpotLightShadowsWithMaps,numClippingPlanes:d.numPlanes,numClipIntersection:d.numIntersection,dithering:R.dithering,shadowMapEnabled:o.shadowMap.enabled&&he.length>0,shadowMapType:o.shadowMap.type,toneMapping:zt,useLegacyLights:o._useLegacyLights,decodeVideoTexture:be&&R.map.isVideoTexture===!0&&R.map.colorSpace===Zt,premultipliedAlpha:R.premultipliedAlpha,doubleSided:R.side===Mi,flipSided:R.side===Qn,useDepthPacking:R.depthPacking>=0,depthPacking:R.depthPacking||0,index0AttributeName:R.index0AttributeName,extensionDerivatives:Le&&R.extensions.derivatives===!0,extensionFragDepth:Le&&R.extensions.fragDepth===!0,extensionDrawBuffers:Le&&R.extensions.drawBuffers===!0,extensionShaderTextureLOD:Le&&R.extensions.shaderTextureLOD===!0,rendererExtensionFragDepth:g||r.has("EXT_frag_depth"),rendererExtensionDrawBuffers:g||r.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:g||r.has("EXT_shader_texture_lod"),customProgramCacheKey:R.customProgramCacheKey()}}function x(R){const N=[];if(R.shaderID?N.push(R.shaderID):(N.push(R.customVertexShaderID),N.push(R.customFragmentShaderID)),R.defines!==void 0)for(const he in R.defines)N.push(he),N.push(R.defines[he]);return R.isRawShaderMaterial===!1&&(z(N,R),D(N,R),N.push(o.outputColorSpace)),N.push(R.customProgramCacheKey),N.join()}function z(R,N){R.push(N.precision),R.push(N.outputColorSpace),R.push(N.envMapMode),R.push(N.envMapCubeUVHeight),R.push(N.mapUv),R.push(N.alphaMapUv),R.push(N.lightMapUv),R.push(N.aoMapUv),R.push(N.bumpMapUv),R.push(N.normalMapUv),R.push(N.displacementMapUv),R.push(N.emissiveMapUv),R.push(N.metalnessMapUv),R.push(N.roughnessMapUv),R.push(N.anisotropyMapUv),R.push(N.clearcoatMapUv),R.push(N.clearcoatNormalMapUv),R.push(N.clearcoatRoughnessMapUv),R.push(N.iridescenceMapUv),R.push(N.iridescenceThicknessMapUv),R.push(N.sheenColorMapUv),R.push(N.sheenRoughnessMapUv),R.push(N.specularMapUv),R.push(N.specularColorMapUv),R.push(N.specularIntensityMapUv),R.push(N.transmissionMapUv),R.push(N.thicknessMapUv),R.push(N.combine),R.push(N.fogExp2),R.push(N.sizeAttenuation),R.push(N.morphTargetsCount),R.push(N.morphAttributeCount),R.push(N.numDirLights),R.push(N.numPointLights),R.push(N.numSpotLights),R.push(N.numSpotLightMaps),R.push(N.numHemiLights),R.push(N.numRectAreaLights),R.push(N.numDirLightShadows),R.push(N.numPointLightShadows),R.push(N.numSpotLightShadows),R.push(N.numSpotLightShadowsWithMaps),R.push(N.shadowMapType),R.push(N.toneMapping),R.push(N.numClippingPlanes),R.push(N.numClipIntersection),R.push(N.depthPacking)}function D(R,N){h.disableAll(),N.isWebGL2&&h.enable(0),N.supportsVertexTextures&&h.enable(1),N.instancing&&h.enable(2),N.instancingColor&&h.enable(3),N.matcap&&h.enable(4),N.envMap&&h.enable(5),N.normalMapObjectSpace&&h.enable(6),N.normalMapTangentSpace&&h.enable(7),N.clearcoat&&h.enable(8),N.iridescence&&h.enable(9),N.alphaTest&&h.enable(10),N.vertexColors&&h.enable(11),N.vertexAlphas&&h.enable(12),N.vertexUv1s&&h.enable(13),N.vertexUv2s&&h.enable(14),N.vertexUv3s&&h.enable(15),N.vertexTangents&&h.enable(16),N.anisotropy&&h.enable(17),R.push(h.mask),h.disableAll(),N.fog&&h.enable(0),N.useFog&&h.enable(1),N.flatShading&&h.enable(2),N.logarithmicDepthBuffer&&h.enable(3),N.skinning&&h.enable(4),N.morphTargets&&h.enable(5),N.morphNormals&&h.enable(6),N.morphColors&&h.enable(7),N.premultipliedAlpha&&h.enable(8),N.shadowMapEnabled&&h.enable(9),N.useLegacyLights&&h.enable(10),N.doubleSided&&h.enable(11),N.flipSided&&h.enable(12),N.useDepthPacking&&h.enable(13),N.dithering&&h.enable(14),N.transmission&&h.enable(15),N.sheen&&h.enable(16),N.opaque&&h.enable(17),N.pointsUvs&&h.enable(18),N.decodeVideoTexture&&h.enable(19),R.push(h.mask)}function O(R){const N=b[R.type];let he;if(N){const oe=Yi[N];he=Vx.clone(oe.uniforms)}else he=R.uniforms;return he}function B(R,N){let he;for(let oe=0,W=v.length;oe<W;oe++){const ie=v[oe];if(ie.cacheKey===N){he=ie,++he.usedTimes;break}}return he===void 0&&(he=new SR(o,N,R,c),v.push(he)),he}function H(R){if(--R.usedTimes===0){const N=v.indexOf(R);v[N]=v[v.length-1],v.pop(),R.destroy()}}function C(R){p.remove(R)}function J(){p.dispose()}return{getParameters:S,getProgramCacheKey:x,getUniforms:O,acquireProgram:B,releaseProgram:H,releaseShaderCache:C,programs:v,dispose:J}}function AR(){let o=new WeakMap;function t(c){let d=o.get(c);return d===void 0&&(d={},o.set(c,d)),d}function i(c){o.delete(c)}function r(c,d,h){o.get(c)[d]=h}function l(){o=new WeakMap}return{get:t,remove:i,update:r,dispose:l}}function wR(o,t){return o.groupOrder!==t.groupOrder?o.groupOrder-t.groupOrder:o.renderOrder!==t.renderOrder?o.renderOrder-t.renderOrder:o.material.id!==t.material.id?o.material.id-t.material.id:o.z!==t.z?o.z-t.z:o.id-t.id}function hy(o,t){return o.groupOrder!==t.groupOrder?o.groupOrder-t.groupOrder:o.renderOrder!==t.renderOrder?o.renderOrder-t.renderOrder:o.z!==t.z?t.z-o.z:o.id-t.id}function dy(){const o=[];let t=0;const i=[],r=[],l=[];function c(){t=0,i.length=0,r.length=0,l.length=0}function d(m,_,M,b,A,S){let x=o[t];return x===void 0?(x={id:m.id,object:m,geometry:_,material:M,groupOrder:b,renderOrder:m.renderOrder,z:A,group:S},o[t]=x):(x.id=m.id,x.object=m,x.geometry=_,x.material=M,x.groupOrder=b,x.renderOrder=m.renderOrder,x.z=A,x.group=S),t++,x}function h(m,_,M,b,A,S){const x=d(m,_,M,b,A,S);M.transmission>0?r.push(x):M.transparent===!0?l.push(x):i.push(x)}function p(m,_,M,b,A,S){const x=d(m,_,M,b,A,S);M.transmission>0?r.unshift(x):M.transparent===!0?l.unshift(x):i.unshift(x)}function v(m,_){i.length>1&&i.sort(m||wR),r.length>1&&r.sort(_||hy),l.length>1&&l.sort(_||hy)}function g(){for(let m=t,_=o.length;m<_;m++){const M=o[m];if(M.id===null)break;M.id=null,M.object=null,M.geometry=null,M.material=null,M.group=null}}return{opaque:i,transmissive:r,transparent:l,init:c,push:h,unshift:p,finish:g,sort:v}}function RR(){let o=new WeakMap;function t(r,l){const c=o.get(r);let d;return c===void 0?(d=new dy,o.set(r,[d])):l>=c.length?(d=new dy,c.push(d)):d=c[l],d}function i(){o=new WeakMap}return{get:t,dispose:i}}function CR(){const o={};return{get:function(t){if(o[t.id]!==void 0)return o[t.id];let i;switch(t.type){case"DirectionalLight":i={direction:new te,color:new Tt};break;case"SpotLight":i={position:new te,direction:new te,color:new Tt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":i={position:new te,color:new Tt,distance:0,decay:0};break;case"HemisphereLight":i={direction:new te,skyColor:new Tt,groundColor:new Tt};break;case"RectAreaLight":i={color:new Tt,position:new te,halfWidth:new te,halfHeight:new te};break}return o[t.id]=i,i}}}function DR(){const o={};return{get:function(t){if(o[t.id]!==void 0)return o[t.id];let i;switch(t.type){case"DirectionalLight":i={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"SpotLight":i={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe};break;case"PointLight":i={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Qe,shadowCameraNear:1,shadowCameraFar:1e3};break}return o[t.id]=i,i}}}let LR=0;function UR(o,t){return(t.castShadow?2:0)-(o.castShadow?2:0)+(t.map?1:0)-(o.map?1:0)}function NR(o,t){const i=new CR,r=DR(),l={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0};for(let g=0;g<9;g++)l.probe.push(new te);const c=new te,d=new ln,h=new ln;function p(g,m){let _=0,M=0,b=0;for(let he=0;he<9;he++)l.probe[he].set(0,0,0);let A=0,S=0,x=0,z=0,D=0,O=0,B=0,H=0,C=0,J=0;g.sort(UR);const R=m===!0?Math.PI:1;for(let he=0,oe=g.length;he<oe;he++){const W=g[he],ie=W.color,$=W.intensity,X=W.distance,Y=W.shadow&&W.shadow.map?W.shadow.map.texture:null;if(W.isAmbientLight)_+=ie.r*$*R,M+=ie.g*$*R,b+=ie.b*$*R;else if(W.isLightProbe)for(let ee=0;ee<9;ee++)l.probe[ee].addScaledVector(W.sh.coefficients[ee],$);else if(W.isDirectionalLight){const ee=i.get(W);if(ee.color.copy(W.color).multiplyScalar(W.intensity*R),W.castShadow){const xe=W.shadow,fe=r.get(W);fe.shadowBias=xe.bias,fe.shadowNormalBias=xe.normalBias,fe.shadowRadius=xe.radius,fe.shadowMapSize=xe.mapSize,l.directionalShadow[A]=fe,l.directionalShadowMap[A]=Y,l.directionalShadowMatrix[A]=W.shadow.matrix,O++}l.directional[A]=ee,A++}else if(W.isSpotLight){const ee=i.get(W);ee.position.setFromMatrixPosition(W.matrixWorld),ee.color.copy(ie).multiplyScalar($*R),ee.distance=X,ee.coneCos=Math.cos(W.angle),ee.penumbraCos=Math.cos(W.angle*(1-W.penumbra)),ee.decay=W.decay,l.spot[x]=ee;const xe=W.shadow;if(W.map&&(l.spotLightMap[C]=W.map,C++,xe.updateMatrices(W),W.castShadow&&J++),l.spotLightMatrix[x]=xe.matrix,W.castShadow){const fe=r.get(W);fe.shadowBias=xe.bias,fe.shadowNormalBias=xe.normalBias,fe.shadowRadius=xe.radius,fe.shadowMapSize=xe.mapSize,l.spotShadow[x]=fe,l.spotShadowMap[x]=Y,H++}x++}else if(W.isRectAreaLight){const ee=i.get(W);ee.color.copy(ie).multiplyScalar($),ee.halfWidth.set(W.width*.5,0,0),ee.halfHeight.set(0,W.height*.5,0),l.rectArea[z]=ee,z++}else if(W.isPointLight){const ee=i.get(W);if(ee.color.copy(W.color).multiplyScalar(W.intensity*R),ee.distance=W.distance,ee.decay=W.decay,W.castShadow){const xe=W.shadow,fe=r.get(W);fe.shadowBias=xe.bias,fe.shadowNormalBias=xe.normalBias,fe.shadowRadius=xe.radius,fe.shadowMapSize=xe.mapSize,fe.shadowCameraNear=xe.camera.near,fe.shadowCameraFar=xe.camera.far,l.pointShadow[S]=fe,l.pointShadowMap[S]=Y,l.pointShadowMatrix[S]=W.shadow.matrix,B++}l.point[S]=ee,S++}else if(W.isHemisphereLight){const ee=i.get(W);ee.skyColor.copy(W.color).multiplyScalar($*R),ee.groundColor.copy(W.groundColor).multiplyScalar($*R),l.hemi[D]=ee,D++}}z>0&&(t.isWebGL2||o.has("OES_texture_float_linear")===!0?(l.rectAreaLTC1=Xe.LTC_FLOAT_1,l.rectAreaLTC2=Xe.LTC_FLOAT_2):o.has("OES_texture_half_float_linear")===!0?(l.rectAreaLTC1=Xe.LTC_HALF_1,l.rectAreaLTC2=Xe.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),l.ambient[0]=_,l.ambient[1]=M,l.ambient[2]=b;const N=l.hash;(N.directionalLength!==A||N.pointLength!==S||N.spotLength!==x||N.rectAreaLength!==z||N.hemiLength!==D||N.numDirectionalShadows!==O||N.numPointShadows!==B||N.numSpotShadows!==H||N.numSpotMaps!==C)&&(l.directional.length=A,l.spot.length=x,l.rectArea.length=z,l.point.length=S,l.hemi.length=D,l.directionalShadow.length=O,l.directionalShadowMap.length=O,l.pointShadow.length=B,l.pointShadowMap.length=B,l.spotShadow.length=H,l.spotShadowMap.length=H,l.directionalShadowMatrix.length=O,l.pointShadowMatrix.length=B,l.spotLightMatrix.length=H+C-J,l.spotLightMap.length=C,l.numSpotLightShadowsWithMaps=J,N.directionalLength=A,N.pointLength=S,N.spotLength=x,N.rectAreaLength=z,N.hemiLength=D,N.numDirectionalShadows=O,N.numPointShadows=B,N.numSpotShadows=H,N.numSpotMaps=C,l.version=LR++)}function v(g,m){let _=0,M=0,b=0,A=0,S=0;const x=m.matrixWorldInverse;for(let z=0,D=g.length;z<D;z++){const O=g[z];if(O.isDirectionalLight){const B=l.directional[_];B.direction.setFromMatrixPosition(O.matrixWorld),c.setFromMatrixPosition(O.target.matrixWorld),B.direction.sub(c),B.direction.transformDirection(x),_++}else if(O.isSpotLight){const B=l.spot[b];B.position.setFromMatrixPosition(O.matrixWorld),B.position.applyMatrix4(x),B.direction.setFromMatrixPosition(O.matrixWorld),c.setFromMatrixPosition(O.target.matrixWorld),B.direction.sub(c),B.direction.transformDirection(x),b++}else if(O.isRectAreaLight){const B=l.rectArea[A];B.position.setFromMatrixPosition(O.matrixWorld),B.position.applyMatrix4(x),h.identity(),d.copy(O.matrixWorld),d.premultiply(x),h.extractRotation(d),B.halfWidth.set(O.width*.5,0,0),B.halfHeight.set(0,O.height*.5,0),B.halfWidth.applyMatrix4(h),B.halfHeight.applyMatrix4(h),A++}else if(O.isPointLight){const B=l.point[M];B.position.setFromMatrixPosition(O.matrixWorld),B.position.applyMatrix4(x),M++}else if(O.isHemisphereLight){const B=l.hemi[S];B.direction.setFromMatrixPosition(O.matrixWorld),B.direction.transformDirection(x),S++}}}return{setup:p,setupView:v,state:l}}function py(o,t){const i=new NR(o,t),r=[],l=[];function c(){r.length=0,l.length=0}function d(m){r.push(m)}function h(m){l.push(m)}function p(m){i.setup(r,m)}function v(m){i.setupView(r,m)}return{init:c,state:{lightsArray:r,shadowsArray:l,lights:i},setupLights:p,setupLightsView:v,pushLight:d,pushShadow:h}}function OR(o,t){let i=new WeakMap;function r(c,d=0){const h=i.get(c);let p;return h===void 0?(p=new py(o,t),i.set(c,[p])):d>=h.length?(p=new py(o,t),h.push(p)):p=h[d],p}function l(){i=new WeakMap}return{get:r,dispose:l}}class PR extends _o{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=C1,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class zR extends _o{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const IR=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,BR=`uniform sampler2D shadow_pass;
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
}`;function FR(o,t,i){let r=new wp;const l=new Qe,c=new Qe,d=new Qt,h=new PR({depthPacking:D1}),p=new zR,v={},g=i.maxTextureSize,m={[Qi]:Qn,[Qn]:Qi,[Mi]:Mi},_=new Ra({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Qe},radius:{value:4}},vertexShader:IR,fragmentShader:BR}),M=_.clone();M.defines.HORIZONTAL_PASS=1;const b=new Ca;b.setAttribute("position",new Oi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const A=new jt(b,_),S=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=_x;let x=this.type;this.render=function(B,H,C){if(S.enabled===!1||S.autoUpdate===!1&&S.needsUpdate===!1||B.length===0)return;const J=o.getRenderTarget(),R=o.getActiveCubeFace(),N=o.getActiveMipmapLevel(),he=o.state;he.setBlending(Ta),he.buffers.color.setClear(1,1,1,1),he.buffers.depth.setTest(!0),he.setScissorTest(!1);const oe=x!==Sa&&this.type===Sa,W=x===Sa&&this.type!==Sa;for(let ie=0,$=B.length;ie<$;ie++){const X=B[ie],Y=X.shadow;if(Y===void 0){console.warn("THREE.WebGLShadowMap:",X,"has no shadow.");continue}if(Y.autoUpdate===!1&&Y.needsUpdate===!1)continue;l.copy(Y.mapSize);const ee=Y.getFrameExtents();if(l.multiply(ee),c.copy(Y.mapSize),(l.x>g||l.y>g)&&(l.x>g&&(c.x=Math.floor(g/ee.x),l.x=c.x*ee.x,Y.mapSize.x=c.x),l.y>g&&(c.y=Math.floor(g/ee.y),l.y=c.y*ee.y,Y.mapSize.y=c.y)),Y.map===null||oe===!0||W===!0){const fe=this.type!==Sa?{minFilter:en,magFilter:en}:{};Y.map!==null&&Y.map.dispose(),Y.map=new wa(l.x,l.y,fe),Y.map.texture.name=X.name+".shadowMap",Y.camera.updateProjectionMatrix()}o.setRenderTarget(Y.map),o.clear();const xe=Y.getViewportCount();for(let fe=0;fe<xe;fe++){const re=Y.getViewport(fe);d.set(c.x*re.x,c.y*re.y,c.x*re.z,c.y*re.w),he.viewport(d),Y.updateMatrices(X,fe),r=Y.getFrustum(),O(H,C,Y.camera,X,this.type)}Y.isPointLightShadow!==!0&&this.type===Sa&&z(Y,C),Y.needsUpdate=!1}x=this.type,S.needsUpdate=!1,o.setRenderTarget(J,R,N)};function z(B,H){const C=t.update(A);_.defines.VSM_SAMPLES!==B.blurSamples&&(_.defines.VSM_SAMPLES=B.blurSamples,M.defines.VSM_SAMPLES=B.blurSamples,_.needsUpdate=!0,M.needsUpdate=!0),B.mapPass===null&&(B.mapPass=new wa(l.x,l.y)),_.uniforms.shadow_pass.value=B.map.texture,_.uniforms.resolution.value=B.mapSize,_.uniforms.radius.value=B.radius,o.setRenderTarget(B.mapPass),o.clear(),o.renderBufferDirect(H,null,C,_,A,null),M.uniforms.shadow_pass.value=B.mapPass.texture,M.uniforms.resolution.value=B.mapSize,M.uniforms.radius.value=B.radius,o.setRenderTarget(B.map),o.clear(),o.renderBufferDirect(H,null,C,M,A,null)}function D(B,H,C,J){let R=null;const N=C.isPointLight===!0?B.customDistanceMaterial:B.customDepthMaterial;if(N!==void 0)R=N;else if(R=C.isPointLight===!0?p:h,o.localClippingEnabled&&H.clipShadows===!0&&Array.isArray(H.clippingPlanes)&&H.clippingPlanes.length!==0||H.displacementMap&&H.displacementScale!==0||H.alphaMap&&H.alphaTest>0||H.map&&H.alphaTest>0){const he=R.uuid,oe=H.uuid;let W=v[he];W===void 0&&(W={},v[he]=W);let ie=W[oe];ie===void 0&&(ie=R.clone(),W[oe]=ie),R=ie}if(R.visible=H.visible,R.wireframe=H.wireframe,J===Sa?R.side=H.shadowSide!==null?H.shadowSide:H.side:R.side=H.shadowSide!==null?H.shadowSide:m[H.side],R.alphaMap=H.alphaMap,R.alphaTest=H.alphaTest,R.map=H.map,R.clipShadows=H.clipShadows,R.clippingPlanes=H.clippingPlanes,R.clipIntersection=H.clipIntersection,R.displacementMap=H.displacementMap,R.displacementScale=H.displacementScale,R.displacementBias=H.displacementBias,R.wireframeLinewidth=H.wireframeLinewidth,R.linewidth=H.linewidth,C.isPointLight===!0&&R.isMeshDistanceMaterial===!0){const he=o.properties.get(R);he.light=C}return R}function O(B,H,C,J,R){if(B.visible===!1)return;if(B.layers.test(H.layers)&&(B.isMesh||B.isLine||B.isPoints)&&(B.castShadow||B.receiveShadow&&R===Sa)&&(!B.frustumCulled||r.intersectsObject(B))){B.modelViewMatrix.multiplyMatrices(C.matrixWorldInverse,B.matrixWorld);const oe=t.update(B),W=B.material;if(Array.isArray(W)){const ie=oe.groups;for(let $=0,X=ie.length;$<X;$++){const Y=ie[$],ee=W[Y.materialIndex];if(ee&&ee.visible){const xe=D(B,ee,J,R);o.renderBufferDirect(C,null,oe,xe,B,Y)}}}else if(W.visible){const ie=D(B,W,J,R);o.renderBufferDirect(C,null,oe,ie,B,null)}}const he=B.children;for(let oe=0,W=he.length;oe<W;oe++)O(he[oe],H,C,J,R)}}function HR(o,t,i){const r=i.isWebGL2;function l(){let V=!1;const ke=new Qt;let ge=null;const Le=new Qt(0,0,0,0);return{setMask:function(Ie){ge!==Ie&&!V&&(o.colorMask(Ie,Ie,Ie,Ie),ge=Ie)},setLocked:function(Ie){V=Ie},setClear:function(Ie,dt,Et,zt,zn){zn===!0&&(Ie*=zt,dt*=zt,Et*=zt),ke.set(Ie,dt,Et,zt),Le.equals(ke)===!1&&(o.clearColor(Ie,dt,Et,zt),Le.copy(ke))},reset:function(){V=!1,ge=null,Le.set(-1,0,0,0)}}}function c(){let V=!1,ke=null,ge=null,Le=null;return{setTest:function(Ie){Ie?k(o.DEPTH_TEST):pe(o.DEPTH_TEST)},setMask:function(Ie){ke!==Ie&&!V&&(o.depthMask(Ie),ke=Ie)},setFunc:function(Ie){if(ge!==Ie){switch(Ie){case r1:o.depthFunc(o.NEVER);break;case s1:o.depthFunc(o.ALWAYS);break;case o1:o.depthFunc(o.LESS);break;case up:o.depthFunc(o.LEQUAL);break;case l1:o.depthFunc(o.EQUAL);break;case u1:o.depthFunc(o.GEQUAL);break;case c1:o.depthFunc(o.GREATER);break;case f1:o.depthFunc(o.NOTEQUAL);break;default:o.depthFunc(o.LEQUAL)}ge=Ie}},setLocked:function(Ie){V=Ie},setClear:function(Ie){Le!==Ie&&(o.clearDepth(Ie),Le=Ie)},reset:function(){V=!1,ke=null,ge=null,Le=null}}}function d(){let V=!1,ke=null,ge=null,Le=null,Ie=null,dt=null,Et=null,zt=null,zn=null;return{setTest:function(wt){V||(wt?k(o.STENCIL_TEST):pe(o.STENCIL_TEST))},setMask:function(wt){ke!==wt&&!V&&(o.stencilMask(wt),ke=wt)},setFunc:function(wt,Xt,Wt){(ge!==wt||Le!==Xt||Ie!==Wt)&&(o.stencilFunc(wt,Xt,Wt),ge=wt,Le=Xt,Ie=Wt)},setOp:function(wt,Xt,Wt){(dt!==wt||Et!==Xt||zt!==Wt)&&(o.stencilOp(wt,Xt,Wt),dt=wt,Et=Xt,zt=Wt)},setLocked:function(wt){V=wt},setClear:function(wt){zn!==wt&&(o.clearStencil(wt),zn=wt)},reset:function(){V=!1,ke=null,ge=null,Le=null,Ie=null,dt=null,Et=null,zt=null,zn=null}}}const h=new l,p=new c,v=new d,g=new WeakMap,m=new WeakMap;let _={},M={},b=new WeakMap,A=[],S=null,x=!1,z=null,D=null,O=null,B=null,H=null,C=null,J=null,R=!1,N=null,he=null,oe=null,W=null,ie=null;const $=o.getParameter(o.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let X=!1,Y=0;const ee=o.getParameter(o.VERSION);ee.indexOf("WebGL")!==-1?(Y=parseFloat(/^WebGL (\d)/.exec(ee)[1]),X=Y>=1):ee.indexOf("OpenGL ES")!==-1&&(Y=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),X=Y>=2);let xe=null,fe={};const re=o.getParameter(o.SCISSOR_BOX),se=o.getParameter(o.VIEWPORT),Oe=new Qt().fromArray(re),L=new Qt().fromArray(se);function K(V,ke,ge,Le){const Ie=new Uint8Array(4),dt=o.createTexture();o.bindTexture(V,dt),o.texParameteri(V,o.TEXTURE_MIN_FILTER,o.NEAREST),o.texParameteri(V,o.TEXTURE_MAG_FILTER,o.NEAREST);for(let Et=0;Et<ge;Et++)r&&(V===o.TEXTURE_3D||V===o.TEXTURE_2D_ARRAY)?o.texImage3D(ke,0,o.RGBA,1,1,Le,0,o.RGBA,o.UNSIGNED_BYTE,Ie):o.texImage2D(ke+Et,0,o.RGBA,1,1,0,o.RGBA,o.UNSIGNED_BYTE,Ie);return dt}const Te={};Te[o.TEXTURE_2D]=K(o.TEXTURE_2D,o.TEXTURE_2D,1),Te[o.TEXTURE_CUBE_MAP]=K(o.TEXTURE_CUBE_MAP,o.TEXTURE_CUBE_MAP_POSITIVE_X,6),r&&(Te[o.TEXTURE_2D_ARRAY]=K(o.TEXTURE_2D_ARRAY,o.TEXTURE_2D_ARRAY,1,1),Te[o.TEXTURE_3D]=K(o.TEXTURE_3D,o.TEXTURE_3D,1,1)),h.setClear(0,0,0,1),p.setClear(1),v.setClear(0),k(o.DEPTH_TEST),p.setFunc(up),De(!1),Ke($0),k(o.CULL_FACE),Ue(Ta);function k(V){_[V]!==!0&&(o.enable(V),_[V]=!0)}function pe(V){_[V]!==!1&&(o.disable(V),_[V]=!1)}function be(V,ke){return M[V]!==ke?(o.bindFramebuffer(V,ke),M[V]=ke,r&&(V===o.DRAW_FRAMEBUFFER&&(M[o.FRAMEBUFFER]=ke),V===o.FRAMEBUFFER&&(M[o.DRAW_FRAMEBUFFER]=ke)),!0):!1}function He(V,ke){let ge=A,Le=!1;if(V)if(ge=b.get(ke),ge===void 0&&(ge=[],b.set(ke,ge)),V.isWebGLMultipleRenderTargets){const Ie=V.texture;if(ge.length!==Ie.length||ge[0]!==o.COLOR_ATTACHMENT0){for(let dt=0,Et=Ie.length;dt<Et;dt++)ge[dt]=o.COLOR_ATTACHMENT0+dt;ge.length=Ie.length,Le=!0}}else ge[0]!==o.COLOR_ATTACHMENT0&&(ge[0]=o.COLOR_ATTACHMENT0,Le=!0);else ge[0]!==o.BACK&&(ge[0]=o.BACK,Le=!0);Le&&(i.isWebGL2?o.drawBuffers(ge):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(ge))}function Ae(V){return S!==V?(o.useProgram(V),S=V,!0):!1}const j={[oo]:o.FUNC_ADD,[Yb]:o.FUNC_SUBTRACT,[Zb]:o.FUNC_REVERSE_SUBTRACT};if(r)j[i_]=o.MIN,j[a_]=o.MAX;else{const V=t.get("EXT_blend_minmax");V!==null&&(j[i_]=V.MIN_EXT,j[a_]=V.MAX_EXT)}const Re={[Qb]:o.ZERO,[Kb]:o.ONE,[Jb]:o.SRC_COLOR,[yx]:o.SRC_ALPHA,[a1]:o.SRC_ALPHA_SATURATE,[n1]:o.DST_COLOR,[e1]:o.DST_ALPHA,[$b]:o.ONE_MINUS_SRC_COLOR,[xx]:o.ONE_MINUS_SRC_ALPHA,[i1]:o.ONE_MINUS_DST_COLOR,[t1]:o.ONE_MINUS_DST_ALPHA};function Ue(V,ke,ge,Le,Ie,dt,Et,zt){if(V===Ta){x===!0&&(pe(o.BLEND),x=!1);return}if(x===!1&&(k(o.BLEND),x=!0),V!==qb){if(V!==z||zt!==R){if((D!==oo||H!==oo)&&(o.blendEquation(o.FUNC_ADD),D=oo,H=oo),zt)switch(V){case co:o.blendFuncSeparate(o.ONE,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case e_:o.blendFunc(o.ONE,o.ONE);break;case t_:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case n_:o.blendFuncSeparate(o.ZERO,o.SRC_COLOR,o.ZERO,o.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}else switch(V){case co:o.blendFuncSeparate(o.SRC_ALPHA,o.ONE_MINUS_SRC_ALPHA,o.ONE,o.ONE_MINUS_SRC_ALPHA);break;case e_:o.blendFunc(o.SRC_ALPHA,o.ONE);break;case t_:o.blendFuncSeparate(o.ZERO,o.ONE_MINUS_SRC_COLOR,o.ZERO,o.ONE);break;case n_:o.blendFunc(o.ZERO,o.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",V);break}O=null,B=null,C=null,J=null,z=V,R=zt}return}Ie=Ie||ke,dt=dt||ge,Et=Et||Le,(ke!==D||Ie!==H)&&(o.blendEquationSeparate(j[ke],j[Ie]),D=ke,H=Ie),(ge!==O||Le!==B||dt!==C||Et!==J)&&(o.blendFuncSeparate(Re[ge],Re[Le],Re[dt],Re[Et]),O=ge,B=Le,C=dt,J=Et),z=V,R=!1}function _e(V,ke){V.side===Mi?pe(o.CULL_FACE):k(o.CULL_FACE);let ge=V.side===Qn;ke&&(ge=!ge),De(ge),V.blending===co&&V.transparent===!1?Ue(Ta):Ue(V.blending,V.blendEquation,V.blendSrc,V.blendDst,V.blendEquationAlpha,V.blendSrcAlpha,V.blendDstAlpha,V.premultipliedAlpha),p.setFunc(V.depthFunc),p.setTest(V.depthTest),p.setMask(V.depthWrite),h.setMask(V.colorWrite);const Le=V.stencilWrite;v.setTest(Le),Le&&(v.setMask(V.stencilWriteMask),v.setFunc(V.stencilFunc,V.stencilRef,V.stencilFuncMask),v.setOp(V.stencilFail,V.stencilZFail,V.stencilZPass)),$e(V.polygonOffset,V.polygonOffsetFactor,V.polygonOffsetUnits),V.alphaToCoverage===!0?k(o.SAMPLE_ALPHA_TO_COVERAGE):pe(o.SAMPLE_ALPHA_TO_COVERAGE)}function De(V){N!==V&&(V?o.frontFace(o.CW):o.frontFace(o.CCW),N=V)}function Ke(V){V!==kb?(k(o.CULL_FACE),V!==he&&(V===$0?o.cullFace(o.BACK):V===Xb?o.cullFace(o.FRONT):o.cullFace(o.FRONT_AND_BACK))):pe(o.CULL_FACE),he=V}function Be(V){V!==oe&&(X&&o.lineWidth(V),oe=V)}function $e(V,ke,ge){V?(k(o.POLYGON_OFFSET_FILL),(W!==ke||ie!==ge)&&(o.polygonOffset(ke,ge),W=ke,ie=ge)):pe(o.POLYGON_OFFSET_FILL)}function ht(V){V?k(o.SCISSOR_TEST):pe(o.SCISSOR_TEST)}function Pt(V){V===void 0&&(V=o.TEXTURE0+$-1),xe!==V&&(o.activeTexture(V),xe=V)}function Kt(V,ke,ge){ge===void 0&&(xe===null?ge=o.TEXTURE0+$-1:ge=xe);let Le=fe[ge];Le===void 0&&(Le={type:void 0,texture:void 0},fe[ge]=Le),(Le.type!==V||Le.texture!==ke)&&(xe!==ge&&(o.activeTexture(ge),xe=ge),o.bindTexture(V,ke||Te[V]),Le.type=V,Le.texture=ke)}function P(){const V=fe[xe];V!==void 0&&V.type!==void 0&&(o.bindTexture(V.type,null),V.type=void 0,V.texture=void 0)}function w(){try{o.compressedTexImage2D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function de(){try{o.compressedTexImage3D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Ne(){try{o.texSubImage2D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Ce(){try{o.texSubImage3D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function Pe(){try{o.compressedTexSubImage2D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function qe(){try{o.compressedTexSubImage3D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function ze(){try{o.texStorage2D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function me(){try{o.texStorage3D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function F(){try{o.texImage2D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function we(){try{o.texImage3D.apply(o,arguments)}catch(V){console.error("THREE.WebGLState:",V)}}function je(V){Oe.equals(V)===!1&&(o.scissor(V.x,V.y,V.z,V.w),Oe.copy(V))}function Fe(V){L.equals(V)===!1&&(o.viewport(V.x,V.y,V.z,V.w),L.copy(V))}function Ve(V,ke){let ge=m.get(ke);ge===void 0&&(ge=new WeakMap,m.set(ke,ge));let Le=ge.get(V);Le===void 0&&(Le=o.getUniformBlockIndex(ke,V.name),ge.set(V,Le))}function rt(V,ke){const Le=m.get(ke).get(V);g.get(ke)!==Le&&(o.uniformBlockBinding(ke,Le,V.__bindingPointIndex),g.set(ke,Le))}function vt(){o.disable(o.BLEND),o.disable(o.CULL_FACE),o.disable(o.DEPTH_TEST),o.disable(o.POLYGON_OFFSET_FILL),o.disable(o.SCISSOR_TEST),o.disable(o.STENCIL_TEST),o.disable(o.SAMPLE_ALPHA_TO_COVERAGE),o.blendEquation(o.FUNC_ADD),o.blendFunc(o.ONE,o.ZERO),o.blendFuncSeparate(o.ONE,o.ZERO,o.ONE,o.ZERO),o.colorMask(!0,!0,!0,!0),o.clearColor(0,0,0,0),o.depthMask(!0),o.depthFunc(o.LESS),o.clearDepth(1),o.stencilMask(4294967295),o.stencilFunc(o.ALWAYS,0,4294967295),o.stencilOp(o.KEEP,o.KEEP,o.KEEP),o.clearStencil(0),o.cullFace(o.BACK),o.frontFace(o.CCW),o.polygonOffset(0,0),o.activeTexture(o.TEXTURE0),o.bindFramebuffer(o.FRAMEBUFFER,null),r===!0&&(o.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),o.bindFramebuffer(o.READ_FRAMEBUFFER,null)),o.useProgram(null),o.lineWidth(1),o.scissor(0,0,o.canvas.width,o.canvas.height),o.viewport(0,0,o.canvas.width,o.canvas.height),_={},xe=null,fe={},M={},b=new WeakMap,A=[],S=null,x=!1,z=null,D=null,O=null,B=null,H=null,C=null,J=null,R=!1,N=null,he=null,oe=null,W=null,ie=null,Oe.set(0,0,o.canvas.width,o.canvas.height),L.set(0,0,o.canvas.width,o.canvas.height),h.reset(),p.reset(),v.reset()}return{buffers:{color:h,depth:p,stencil:v},enable:k,disable:pe,bindFramebuffer:be,drawBuffers:He,useProgram:Ae,setBlending:Ue,setMaterial:_e,setFlipSided:De,setCullFace:Ke,setLineWidth:Be,setPolygonOffset:$e,setScissorTest:ht,activeTexture:Pt,bindTexture:Kt,unbindTexture:P,compressedTexImage2D:w,compressedTexImage3D:de,texImage2D:F,texImage3D:we,updateUBOMapping:Ve,uniformBlockBinding:rt,texStorage2D:ze,texStorage3D:me,texSubImage2D:Ne,texSubImage3D:Ce,compressedTexSubImage2D:Pe,compressedTexSubImage3D:qe,scissor:je,viewport:Fe,reset:vt}}function GR(o,t,i,r,l,c,d){const h=l.isWebGL2,p=l.maxTextures,v=l.maxCubemapSize,g=l.maxTextureSize,m=l.maxSamples,_=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,M=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),b=new WeakMap;let A;const S=new WeakMap;let x=!1;try{x=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function z(P,w){return x?new OffscreenCanvas(P,w):zc("canvas")}function D(P,w,de,Ne){let Ce=1;if((P.width>Ne||P.height>Ne)&&(Ce=Ne/Math.max(P.width,P.height)),Ce<1||w===!0)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap){const Pe=w?gp:Math.floor,qe=Pe(Ce*P.width),ze=Pe(Ce*P.height);A===void 0&&(A=z(qe,ze));const me=de?z(qe,ze):A;return me.width=qe,me.height=ze,me.getContext("2d").drawImage(P,0,0,qe,ze),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+P.width+"x"+P.height+") to ("+qe+"x"+ze+")."),me}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+P.width+"x"+P.height+")."),P;return P}function O(P){return U_(P.width)&&U_(P.height)}function B(P){return h?!1:P.wrapS!==Ui||P.wrapT!==Ui||P.minFilter!==en&&P.minFilter!==xi}function H(P,w){return P.generateMipmaps&&w&&P.minFilter!==en&&P.minFilter!==xi}function C(P){o.generateMipmap(P)}function J(P,w,de,Ne,Ce=!1){if(h===!1)return w;if(P!==null){if(o[P]!==void 0)return o[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let Pe=w;return w===o.RED&&(de===o.FLOAT&&(Pe=o.R32F),de===o.HALF_FLOAT&&(Pe=o.R16F),de===o.UNSIGNED_BYTE&&(Pe=o.R8)),w===o.RED_INTEGER&&(de===o.UNSIGNED_BYTE&&(Pe=o.R8UI),de===o.UNSIGNED_SHORT&&(Pe=o.R16UI),de===o.UNSIGNED_INT&&(Pe=o.R32UI),de===o.BYTE&&(Pe=o.R8I),de===o.SHORT&&(Pe=o.R16I),de===o.INT&&(Pe=o.R32I)),w===o.RG&&(de===o.FLOAT&&(Pe=o.RG32F),de===o.HALF_FLOAT&&(Pe=o.RG16F),de===o.UNSIGNED_BYTE&&(Pe=o.RG8)),w===o.RGBA&&(de===o.FLOAT&&(Pe=o.RGBA32F),de===o.HALF_FLOAT&&(Pe=o.RGBA16F),de===o.UNSIGNED_BYTE&&(Pe=Ne===Zt&&Ce===!1?o.SRGB8_ALPHA8:o.RGBA8),de===o.UNSIGNED_SHORT_4_4_4_4&&(Pe=o.RGBA4),de===o.UNSIGNED_SHORT_5_5_5_1&&(Pe=o.RGB5_A1)),(Pe===o.R16F||Pe===o.R32F||Pe===o.RG16F||Pe===o.RG32F||Pe===o.RGBA16F||Pe===o.RGBA32F)&&t.get("EXT_color_buffer_float"),Pe}function R(P,w,de){return H(P,de)===!0||P.isFramebufferTexture&&P.minFilter!==en&&P.minFilter!==xi?Math.log2(Math.max(w.width,w.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?w.mipmaps.length:1}function N(P){return P===en||P===r_||P===Td?o.NEAREST:o.LINEAR}function he(P){const w=P.target;w.removeEventListener("dispose",he),W(w),w.isVideoTexture&&b.delete(w)}function oe(P){const w=P.target;w.removeEventListener("dispose",oe),$(w)}function W(P){const w=r.get(P);if(w.__webglInit===void 0)return;const de=P.source,Ne=S.get(de);if(Ne){const Ce=Ne[w.__cacheKey];Ce.usedTimes--,Ce.usedTimes===0&&ie(P),Object.keys(Ne).length===0&&S.delete(de)}r.remove(P)}function ie(P){const w=r.get(P);o.deleteTexture(w.__webglTexture);const de=P.source,Ne=S.get(de);delete Ne[w.__cacheKey],d.memory.textures--}function $(P){const w=P.texture,de=r.get(P),Ne=r.get(w);if(Ne.__webglTexture!==void 0&&(o.deleteTexture(Ne.__webglTexture),d.memory.textures--),P.depthTexture&&P.depthTexture.dispose(),P.isWebGLCubeRenderTarget)for(let Ce=0;Ce<6;Ce++){if(Array.isArray(de.__webglFramebuffer[Ce]))for(let Pe=0;Pe<de.__webglFramebuffer[Ce].length;Pe++)o.deleteFramebuffer(de.__webglFramebuffer[Ce][Pe]);else o.deleteFramebuffer(de.__webglFramebuffer[Ce]);de.__webglDepthbuffer&&o.deleteRenderbuffer(de.__webglDepthbuffer[Ce])}else{if(Array.isArray(de.__webglFramebuffer))for(let Ce=0;Ce<de.__webglFramebuffer.length;Ce++)o.deleteFramebuffer(de.__webglFramebuffer[Ce]);else o.deleteFramebuffer(de.__webglFramebuffer);if(de.__webglDepthbuffer&&o.deleteRenderbuffer(de.__webglDepthbuffer),de.__webglMultisampledFramebuffer&&o.deleteFramebuffer(de.__webglMultisampledFramebuffer),de.__webglColorRenderbuffer)for(let Ce=0;Ce<de.__webglColorRenderbuffer.length;Ce++)de.__webglColorRenderbuffer[Ce]&&o.deleteRenderbuffer(de.__webglColorRenderbuffer[Ce]);de.__webglDepthRenderbuffer&&o.deleteRenderbuffer(de.__webglDepthRenderbuffer)}if(P.isWebGLMultipleRenderTargets)for(let Ce=0,Pe=w.length;Ce<Pe;Ce++){const qe=r.get(w[Ce]);qe.__webglTexture&&(o.deleteTexture(qe.__webglTexture),d.memory.textures--),r.remove(w[Ce])}r.remove(w),r.remove(P)}let X=0;function Y(){X=0}function ee(){const P=X;return P>=p&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+p),X+=1,P}function xe(P){const w=[];return w.push(P.wrapS),w.push(P.wrapT),w.push(P.wrapR||0),w.push(P.magFilter),w.push(P.minFilter),w.push(P.anisotropy),w.push(P.internalFormat),w.push(P.format),w.push(P.type),w.push(P.generateMipmaps),w.push(P.premultiplyAlpha),w.push(P.flipY),w.push(P.unpackAlignment),w.push(P.colorSpace),w.join()}function fe(P,w){const de=r.get(P);if(P.isVideoTexture&&Pt(P),P.isRenderTargetTexture===!1&&P.version>0&&de.__version!==P.version){const Ne=P.image;if(Ne===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Ne.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{be(de,P,w);return}}i.bindTexture(o.TEXTURE_2D,de.__webglTexture,o.TEXTURE0+w)}function re(P,w){const de=r.get(P);if(P.version>0&&de.__version!==P.version){be(de,P,w);return}i.bindTexture(o.TEXTURE_2D_ARRAY,de.__webglTexture,o.TEXTURE0+w)}function se(P,w){const de=r.get(P);if(P.version>0&&de.__version!==P.version){be(de,P,w);return}i.bindTexture(o.TEXTURE_3D,de.__webglTexture,o.TEXTURE0+w)}function Oe(P,w){const de=r.get(P);if(P.version>0&&de.__version!==P.version){He(de,P,w);return}i.bindTexture(o.TEXTURE_CUBE_MAP,de.__webglTexture,o.TEXTURE0+w)}const L={[fp]:o.REPEAT,[Ui]:o.CLAMP_TO_EDGE,[hp]:o.MIRRORED_REPEAT},K={[en]:o.NEAREST,[r_]:o.NEAREST_MIPMAP_NEAREST,[Td]:o.NEAREST_MIPMAP_LINEAR,[xi]:o.LINEAR,[y1]:o.LINEAR_MIPMAP_NEAREST,[wl]:o.LINEAR_MIPMAP_LINEAR},Te={[N1]:o.NEVER,[H1]:o.ALWAYS,[O1]:o.LESS,[z1]:o.LEQUAL,[P1]:o.EQUAL,[F1]:o.GEQUAL,[I1]:o.GREATER,[B1]:o.NOTEQUAL};function k(P,w,de){if(de?(o.texParameteri(P,o.TEXTURE_WRAP_S,L[w.wrapS]),o.texParameteri(P,o.TEXTURE_WRAP_T,L[w.wrapT]),(P===o.TEXTURE_3D||P===o.TEXTURE_2D_ARRAY)&&o.texParameteri(P,o.TEXTURE_WRAP_R,L[w.wrapR]),o.texParameteri(P,o.TEXTURE_MAG_FILTER,K[w.magFilter]),o.texParameteri(P,o.TEXTURE_MIN_FILTER,K[w.minFilter])):(o.texParameteri(P,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(P,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE),(P===o.TEXTURE_3D||P===o.TEXTURE_2D_ARRAY)&&o.texParameteri(P,o.TEXTURE_WRAP_R,o.CLAMP_TO_EDGE),(w.wrapS!==Ui||w.wrapT!==Ui)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),o.texParameteri(P,o.TEXTURE_MAG_FILTER,N(w.magFilter)),o.texParameteri(P,o.TEXTURE_MIN_FILTER,N(w.minFilter)),w.minFilter!==en&&w.minFilter!==xi&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),w.compareFunction&&(o.texParameteri(P,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(P,o.TEXTURE_COMPARE_FUNC,Te[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){const Ne=t.get("EXT_texture_filter_anisotropic");if(w.magFilter===en||w.minFilter!==Td&&w.minFilter!==wl||w.type===Ea&&t.has("OES_texture_float_linear")===!1||h===!1&&w.type===mo&&t.has("OES_texture_half_float_linear")===!1)return;(w.anisotropy>1||r.get(w).__currentAnisotropy)&&(o.texParameterf(P,Ne.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,l.getMaxAnisotropy())),r.get(w).__currentAnisotropy=w.anisotropy)}}function pe(P,w){let de=!1;P.__webglInit===void 0&&(P.__webglInit=!0,w.addEventListener("dispose",he));const Ne=w.source;let Ce=S.get(Ne);Ce===void 0&&(Ce={},S.set(Ne,Ce));const Pe=xe(w);if(Pe!==P.__cacheKey){Ce[Pe]===void 0&&(Ce[Pe]={texture:o.createTexture(),usedTimes:0},d.memory.textures++,de=!0),Ce[Pe].usedTimes++;const qe=Ce[P.__cacheKey];qe!==void 0&&(Ce[P.__cacheKey].usedTimes--,qe.usedTimes===0&&ie(w)),P.__cacheKey=Pe,P.__webglTexture=Ce[Pe].texture}return de}function be(P,w,de){let Ne=o.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(Ne=o.TEXTURE_2D_ARRAY),w.isData3DTexture&&(Ne=o.TEXTURE_3D);const Ce=pe(P,w),Pe=w.source;i.bindTexture(Ne,P.__webglTexture,o.TEXTURE0+de);const qe=r.get(Pe);if(Pe.version!==qe.__version||Ce===!0){i.activeTexture(o.TEXTURE0+de),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,w.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,w.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,o.NONE);const ze=B(w)&&O(w.image)===!1;let me=D(w.image,ze,!1,g);me=Kt(w,me);const F=O(me)||h,we=c.convert(w.format,w.colorSpace);let je=c.convert(w.type),Fe=J(w.internalFormat,we,je,w.colorSpace,w.isVideoTexture);k(Ne,w,F);let Ve;const rt=w.mipmaps,vt=h&&w.isVideoTexture!==!0,V=qe.__version===void 0||Ce===!0,ke=R(w,me,F);if(w.isDepthTexture)Fe=o.DEPTH_COMPONENT,h?w.type===Ea?Fe=o.DEPTH_COMPONENT32F:w.type===ur?Fe=o.DEPTH_COMPONENT24:w.type===Xr?Fe=o.DEPTH24_STENCIL8:Fe=o.DEPTH_COMPONENT16:w.type===Ea&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),w.format===Wr&&Fe===o.DEPTH_COMPONENT&&w.type!==Tp&&w.type!==ur&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),w.type=ur,je=c.convert(w.type)),w.format===go&&Fe===o.DEPTH_COMPONENT&&(Fe=o.DEPTH_STENCIL,w.type!==Xr&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),w.type=Xr,je=c.convert(w.type))),V&&(vt?i.texStorage2D(o.TEXTURE_2D,1,Fe,me.width,me.height):i.texImage2D(o.TEXTURE_2D,0,Fe,me.width,me.height,0,we,je,null));else if(w.isDataTexture)if(rt.length>0&&F){vt&&V&&i.texStorage2D(o.TEXTURE_2D,ke,Fe,rt[0].width,rt[0].height);for(let ge=0,Le=rt.length;ge<Le;ge++)Ve=rt[ge],vt?i.texSubImage2D(o.TEXTURE_2D,ge,0,0,Ve.width,Ve.height,we,je,Ve.data):i.texImage2D(o.TEXTURE_2D,ge,Fe,Ve.width,Ve.height,0,we,je,Ve.data);w.generateMipmaps=!1}else vt?(V&&i.texStorage2D(o.TEXTURE_2D,ke,Fe,me.width,me.height),i.texSubImage2D(o.TEXTURE_2D,0,0,0,me.width,me.height,we,je,me.data)):i.texImage2D(o.TEXTURE_2D,0,Fe,me.width,me.height,0,we,je,me.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){vt&&V&&i.texStorage3D(o.TEXTURE_2D_ARRAY,ke,Fe,rt[0].width,rt[0].height,me.depth);for(let ge=0,Le=rt.length;ge<Le;ge++)Ve=rt[ge],w.format!==Ni?we!==null?vt?i.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,ge,0,0,0,Ve.width,Ve.height,me.depth,we,Ve.data,0,0):i.compressedTexImage3D(o.TEXTURE_2D_ARRAY,ge,Fe,Ve.width,Ve.height,me.depth,0,Ve.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):vt?i.texSubImage3D(o.TEXTURE_2D_ARRAY,ge,0,0,0,Ve.width,Ve.height,me.depth,we,je,Ve.data):i.texImage3D(o.TEXTURE_2D_ARRAY,ge,Fe,Ve.width,Ve.height,me.depth,0,we,je,Ve.data)}else{vt&&V&&i.texStorage2D(o.TEXTURE_2D,ke,Fe,rt[0].width,rt[0].height);for(let ge=0,Le=rt.length;ge<Le;ge++)Ve=rt[ge],w.format!==Ni?we!==null?vt?i.compressedTexSubImage2D(o.TEXTURE_2D,ge,0,0,Ve.width,Ve.height,we,Ve.data):i.compressedTexImage2D(o.TEXTURE_2D,ge,Fe,Ve.width,Ve.height,0,Ve.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):vt?i.texSubImage2D(o.TEXTURE_2D,ge,0,0,Ve.width,Ve.height,we,je,Ve.data):i.texImage2D(o.TEXTURE_2D,ge,Fe,Ve.width,Ve.height,0,we,je,Ve.data)}else if(w.isDataArrayTexture)vt?(V&&i.texStorage3D(o.TEXTURE_2D_ARRAY,ke,Fe,me.width,me.height,me.depth),i.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,me.width,me.height,me.depth,we,je,me.data)):i.texImage3D(o.TEXTURE_2D_ARRAY,0,Fe,me.width,me.height,me.depth,0,we,je,me.data);else if(w.isData3DTexture)vt?(V&&i.texStorage3D(o.TEXTURE_3D,ke,Fe,me.width,me.height,me.depth),i.texSubImage3D(o.TEXTURE_3D,0,0,0,0,me.width,me.height,me.depth,we,je,me.data)):i.texImage3D(o.TEXTURE_3D,0,Fe,me.width,me.height,me.depth,0,we,je,me.data);else if(w.isFramebufferTexture){if(V)if(vt)i.texStorage2D(o.TEXTURE_2D,ke,Fe,me.width,me.height);else{let ge=me.width,Le=me.height;for(let Ie=0;Ie<ke;Ie++)i.texImage2D(o.TEXTURE_2D,Ie,Fe,ge,Le,0,we,je,null),ge>>=1,Le>>=1}}else if(rt.length>0&&F){vt&&V&&i.texStorage2D(o.TEXTURE_2D,ke,Fe,rt[0].width,rt[0].height);for(let ge=0,Le=rt.length;ge<Le;ge++)Ve=rt[ge],vt?i.texSubImage2D(o.TEXTURE_2D,ge,0,0,we,je,Ve):i.texImage2D(o.TEXTURE_2D,ge,Fe,we,je,Ve);w.generateMipmaps=!1}else vt?(V&&i.texStorage2D(o.TEXTURE_2D,ke,Fe,me.width,me.height),i.texSubImage2D(o.TEXTURE_2D,0,0,0,we,je,me)):i.texImage2D(o.TEXTURE_2D,0,Fe,we,je,me);H(w,F)&&C(Ne),qe.__version=Pe.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function He(P,w,de){if(w.image.length!==6)return;const Ne=pe(P,w),Ce=w.source;i.bindTexture(o.TEXTURE_CUBE_MAP,P.__webglTexture,o.TEXTURE0+de);const Pe=r.get(Ce);if(Ce.version!==Pe.__version||Ne===!0){i.activeTexture(o.TEXTURE0+de),o.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,w.flipY),o.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),o.pixelStorei(o.UNPACK_ALIGNMENT,w.unpackAlignment),o.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,o.NONE);const qe=w.isCompressedTexture||w.image[0].isCompressedTexture,ze=w.image[0]&&w.image[0].isDataTexture,me=[];for(let ge=0;ge<6;ge++)!qe&&!ze?me[ge]=D(w.image[ge],!1,!0,v):me[ge]=ze?w.image[ge].image:w.image[ge],me[ge]=Kt(w,me[ge]);const F=me[0],we=O(F)||h,je=c.convert(w.format,w.colorSpace),Fe=c.convert(w.type),Ve=J(w.internalFormat,je,Fe,w.colorSpace),rt=h&&w.isVideoTexture!==!0,vt=Pe.__version===void 0||Ne===!0;let V=R(w,F,we);k(o.TEXTURE_CUBE_MAP,w,we);let ke;if(qe){rt&&vt&&i.texStorage2D(o.TEXTURE_CUBE_MAP,V,Ve,F.width,F.height);for(let ge=0;ge<6;ge++){ke=me[ge].mipmaps;for(let Le=0;Le<ke.length;Le++){const Ie=ke[Le];w.format!==Ni?je!==null?rt?i.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Le,0,0,Ie.width,Ie.height,je,Ie.data):i.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Le,Ve,Ie.width,Ie.height,0,Ie.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):rt?i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Le,0,0,Ie.width,Ie.height,je,Fe,Ie.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Le,Ve,Ie.width,Ie.height,0,je,Fe,Ie.data)}}}else{ke=w.mipmaps,rt&&vt&&(ke.length>0&&V++,i.texStorage2D(o.TEXTURE_CUBE_MAP,V,Ve,me[0].width,me[0].height));for(let ge=0;ge<6;ge++)if(ze){rt?i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,me[ge].width,me[ge].height,je,Fe,me[ge].data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,Ve,me[ge].width,me[ge].height,0,je,Fe,me[ge].data);for(let Le=0;Le<ke.length;Le++){const dt=ke[Le].image[ge].image;rt?i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Le+1,0,0,dt.width,dt.height,je,Fe,dt.data):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Le+1,Ve,dt.width,dt.height,0,je,Fe,dt.data)}}else{rt?i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,0,0,je,Fe,me[ge]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,0,Ve,je,Fe,me[ge]);for(let Le=0;Le<ke.length;Le++){const Ie=ke[Le];rt?i.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Le+1,0,0,je,Fe,Ie.image[ge]):i.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+ge,Le+1,Ve,je,Fe,Ie.image[ge])}}}H(w,we)&&C(o.TEXTURE_CUBE_MAP),Pe.__version=Ce.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function Ae(P,w,de,Ne,Ce,Pe){const qe=c.convert(de.format,de.colorSpace),ze=c.convert(de.type),me=J(de.internalFormat,qe,ze,de.colorSpace);if(!r.get(w).__hasExternalTextures){const we=Math.max(1,w.width>>Pe),je=Math.max(1,w.height>>Pe);Ce===o.TEXTURE_3D||Ce===o.TEXTURE_2D_ARRAY?i.texImage3D(Ce,Pe,me,we,je,w.depth,0,qe,ze,null):i.texImage2D(Ce,Pe,me,we,je,0,qe,ze,null)}i.bindFramebuffer(o.FRAMEBUFFER,P),ht(w)?_.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,Ne,Ce,r.get(de).__webglTexture,0,$e(w)):(Ce===o.TEXTURE_2D||Ce>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&Ce<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,Ne,Ce,r.get(de).__webglTexture,Pe),i.bindFramebuffer(o.FRAMEBUFFER,null)}function j(P,w,de){if(o.bindRenderbuffer(o.RENDERBUFFER,P),w.depthBuffer&&!w.stencilBuffer){let Ne=o.DEPTH_COMPONENT16;if(de||ht(w)){const Ce=w.depthTexture;Ce&&Ce.isDepthTexture&&(Ce.type===Ea?Ne=o.DEPTH_COMPONENT32F:Ce.type===ur&&(Ne=o.DEPTH_COMPONENT24));const Pe=$e(w);ht(w)?_.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,Pe,Ne,w.width,w.height):o.renderbufferStorageMultisample(o.RENDERBUFFER,Pe,Ne,w.width,w.height)}else o.renderbufferStorage(o.RENDERBUFFER,Ne,w.width,w.height);o.framebufferRenderbuffer(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.RENDERBUFFER,P)}else if(w.depthBuffer&&w.stencilBuffer){const Ne=$e(w);de&&ht(w)===!1?o.renderbufferStorageMultisample(o.RENDERBUFFER,Ne,o.DEPTH24_STENCIL8,w.width,w.height):ht(w)?_.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,Ne,o.DEPTH24_STENCIL8,w.width,w.height):o.renderbufferStorage(o.RENDERBUFFER,o.DEPTH_STENCIL,w.width,w.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.RENDERBUFFER,P)}else{const Ne=w.isWebGLMultipleRenderTargets===!0?w.texture:[w.texture];for(let Ce=0;Ce<Ne.length;Ce++){const Pe=Ne[Ce],qe=c.convert(Pe.format,Pe.colorSpace),ze=c.convert(Pe.type),me=J(Pe.internalFormat,qe,ze,Pe.colorSpace),F=$e(w);de&&ht(w)===!1?o.renderbufferStorageMultisample(o.RENDERBUFFER,F,me,w.width,w.height):ht(w)?_.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,F,me,w.width,w.height):o.renderbufferStorage(o.RENDERBUFFER,me,w.width,w.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function Re(P,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(i.bindFramebuffer(o.FRAMEBUFFER,P),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!r.get(w.depthTexture).__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),fe(w.depthTexture,0);const Ne=r.get(w.depthTexture).__webglTexture,Ce=$e(w);if(w.depthTexture.format===Wr)ht(w)?_.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,Ne,0,Ce):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_ATTACHMENT,o.TEXTURE_2D,Ne,0);else if(w.depthTexture.format===go)ht(w)?_.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,Ne,0,Ce):o.framebufferTexture2D(o.FRAMEBUFFER,o.DEPTH_STENCIL_ATTACHMENT,o.TEXTURE_2D,Ne,0);else throw new Error("Unknown depthTexture format")}function Ue(P){const w=r.get(P),de=P.isWebGLCubeRenderTarget===!0;if(P.depthTexture&&!w.__autoAllocateDepthBuffer){if(de)throw new Error("target.depthTexture not supported in Cube render targets");Re(w.__webglFramebuffer,P)}else if(de){w.__webglDepthbuffer=[];for(let Ne=0;Ne<6;Ne++)i.bindFramebuffer(o.FRAMEBUFFER,w.__webglFramebuffer[Ne]),w.__webglDepthbuffer[Ne]=o.createRenderbuffer(),j(w.__webglDepthbuffer[Ne],P,!1)}else i.bindFramebuffer(o.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer=o.createRenderbuffer(),j(w.__webglDepthbuffer,P,!1);i.bindFramebuffer(o.FRAMEBUFFER,null)}function _e(P,w,de){const Ne=r.get(P);w!==void 0&&Ae(Ne.__webglFramebuffer,P,P.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),de!==void 0&&Ue(P)}function De(P){const w=P.texture,de=r.get(P),Ne=r.get(w);P.addEventListener("dispose",oe),P.isWebGLMultipleRenderTargets!==!0&&(Ne.__webglTexture===void 0&&(Ne.__webglTexture=o.createTexture()),Ne.__version=w.version,d.memory.textures++);const Ce=P.isWebGLCubeRenderTarget===!0,Pe=P.isWebGLMultipleRenderTargets===!0,qe=O(P)||h;if(Ce){de.__webglFramebuffer=[];for(let ze=0;ze<6;ze++)if(h&&w.mipmaps&&w.mipmaps.length>0){de.__webglFramebuffer[ze]=[];for(let me=0;me<w.mipmaps.length;me++)de.__webglFramebuffer[ze][me]=o.createFramebuffer()}else de.__webglFramebuffer[ze]=o.createFramebuffer()}else{if(h&&w.mipmaps&&w.mipmaps.length>0){de.__webglFramebuffer=[];for(let ze=0;ze<w.mipmaps.length;ze++)de.__webglFramebuffer[ze]=o.createFramebuffer()}else de.__webglFramebuffer=o.createFramebuffer();if(Pe)if(l.drawBuffers){const ze=P.texture;for(let me=0,F=ze.length;me<F;me++){const we=r.get(ze[me]);we.__webglTexture===void 0&&(we.__webglTexture=o.createTexture(),d.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(h&&P.samples>0&&ht(P)===!1){const ze=Pe?w:[w];de.__webglMultisampledFramebuffer=o.createFramebuffer(),de.__webglColorRenderbuffer=[],i.bindFramebuffer(o.FRAMEBUFFER,de.__webglMultisampledFramebuffer);for(let me=0;me<ze.length;me++){const F=ze[me];de.__webglColorRenderbuffer[me]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,de.__webglColorRenderbuffer[me]);const we=c.convert(F.format,F.colorSpace),je=c.convert(F.type),Fe=J(F.internalFormat,we,je,F.colorSpace,P.isXRRenderTarget===!0),Ve=$e(P);o.renderbufferStorageMultisample(o.RENDERBUFFER,Ve,Fe,P.width,P.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+me,o.RENDERBUFFER,de.__webglColorRenderbuffer[me])}o.bindRenderbuffer(o.RENDERBUFFER,null),P.depthBuffer&&(de.__webglDepthRenderbuffer=o.createRenderbuffer(),j(de.__webglDepthRenderbuffer,P,!0)),i.bindFramebuffer(o.FRAMEBUFFER,null)}}if(Ce){i.bindTexture(o.TEXTURE_CUBE_MAP,Ne.__webglTexture),k(o.TEXTURE_CUBE_MAP,w,qe);for(let ze=0;ze<6;ze++)if(h&&w.mipmaps&&w.mipmaps.length>0)for(let me=0;me<w.mipmaps.length;me++)Ae(de.__webglFramebuffer[ze][me],P,w,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+ze,me);else Ae(de.__webglFramebuffer[ze],P,w,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+ze,0);H(w,qe)&&C(o.TEXTURE_CUBE_MAP),i.unbindTexture()}else if(Pe){const ze=P.texture;for(let me=0,F=ze.length;me<F;me++){const we=ze[me],je=r.get(we);i.bindTexture(o.TEXTURE_2D,je.__webglTexture),k(o.TEXTURE_2D,we,qe),Ae(de.__webglFramebuffer,P,we,o.COLOR_ATTACHMENT0+me,o.TEXTURE_2D,0),H(we,qe)&&C(o.TEXTURE_2D)}i.unbindTexture()}else{let ze=o.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(h?ze=P.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),i.bindTexture(ze,Ne.__webglTexture),k(ze,w,qe),h&&w.mipmaps&&w.mipmaps.length>0)for(let me=0;me<w.mipmaps.length;me++)Ae(de.__webglFramebuffer[me],P,w,o.COLOR_ATTACHMENT0,ze,me);else Ae(de.__webglFramebuffer,P,w,o.COLOR_ATTACHMENT0,ze,0);H(w,qe)&&C(ze),i.unbindTexture()}P.depthBuffer&&Ue(P)}function Ke(P){const w=O(P)||h,de=P.isWebGLMultipleRenderTargets===!0?P.texture:[P.texture];for(let Ne=0,Ce=de.length;Ne<Ce;Ne++){const Pe=de[Ne];if(H(Pe,w)){const qe=P.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:o.TEXTURE_2D,ze=r.get(Pe).__webglTexture;i.bindTexture(qe,ze),C(qe),i.unbindTexture()}}}function Be(P){if(h&&P.samples>0&&ht(P)===!1){const w=P.isWebGLMultipleRenderTargets?P.texture:[P.texture],de=P.width,Ne=P.height;let Ce=o.COLOR_BUFFER_BIT;const Pe=[],qe=P.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,ze=r.get(P),me=P.isWebGLMultipleRenderTargets===!0;if(me)for(let F=0;F<w.length;F++)i.bindFramebuffer(o.FRAMEBUFFER,ze.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+F,o.RENDERBUFFER,null),i.bindFramebuffer(o.FRAMEBUFFER,ze.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+F,o.TEXTURE_2D,null,0);i.bindFramebuffer(o.READ_FRAMEBUFFER,ze.__webglMultisampledFramebuffer),i.bindFramebuffer(o.DRAW_FRAMEBUFFER,ze.__webglFramebuffer);for(let F=0;F<w.length;F++){Pe.push(o.COLOR_ATTACHMENT0+F),P.depthBuffer&&Pe.push(qe);const we=ze.__ignoreDepthValues!==void 0?ze.__ignoreDepthValues:!1;if(we===!1&&(P.depthBuffer&&(Ce|=o.DEPTH_BUFFER_BIT),P.stencilBuffer&&(Ce|=o.STENCIL_BUFFER_BIT)),me&&o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,ze.__webglColorRenderbuffer[F]),we===!0&&(o.invalidateFramebuffer(o.READ_FRAMEBUFFER,[qe]),o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[qe])),me){const je=r.get(w[F]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,je,0)}o.blitFramebuffer(0,0,de,Ne,0,0,de,Ne,Ce,o.NEAREST),M&&o.invalidateFramebuffer(o.READ_FRAMEBUFFER,Pe)}if(i.bindFramebuffer(o.READ_FRAMEBUFFER,null),i.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),me)for(let F=0;F<w.length;F++){i.bindFramebuffer(o.FRAMEBUFFER,ze.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+F,o.RENDERBUFFER,ze.__webglColorRenderbuffer[F]);const we=r.get(w[F]).__webglTexture;i.bindFramebuffer(o.FRAMEBUFFER,ze.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+F,o.TEXTURE_2D,we,0)}i.bindFramebuffer(o.DRAW_FRAMEBUFFER,ze.__webglMultisampledFramebuffer)}}function $e(P){return Math.min(m,P.samples)}function ht(P){const w=r.get(P);return h&&P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Pt(P){const w=d.render.frame;b.get(P)!==w&&(b.set(P,w),P.update())}function Kt(P,w){const de=P.colorSpace,Ne=P.format,Ce=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||P.format===pp||de!==Ki&&de!==Yr&&(de===Zt||de===Hc?h===!1?t.has("EXT_sRGB")===!0&&Ne===Ni?(P.format=pp,P.minFilter=xi,P.generateMipmaps=!1):w=Ux.sRGBToLinear(w):(Ne!==Ni||Ce!==fr)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",de)),w}this.allocateTextureUnit=ee,this.resetTextureUnits=Y,this.setTexture2D=fe,this.setTexture2DArray=re,this.setTexture3D=se,this.setTextureCube=Oe,this.rebindTextures=_e,this.setupRenderTarget=De,this.updateRenderTargetMipmap=Ke,this.updateMultisampleRenderTarget=Be,this.setupDepthRenderbuffer=Ue,this.setupFrameBufferTexture=Ae,this.useMultisampledRTT=ht}const VR=0,gn=1;function jR(o,t,i){const r=i.isWebGL2;function l(c,d=Yr){let h;const p=d===Zt||d===Hc?gn:VR;if(c===fr)return o.UNSIGNED_BYTE;if(c===bx)return o.UNSIGNED_SHORT_4_4_4_4;if(c===Tx)return o.UNSIGNED_SHORT_5_5_5_1;if(c===x1)return o.BYTE;if(c===S1)return o.SHORT;if(c===Tp)return o.UNSIGNED_SHORT;if(c===Ex)return o.INT;if(c===ur)return o.UNSIGNED_INT;if(c===Ea)return o.FLOAT;if(c===mo)return r?o.HALF_FLOAT:(h=t.get("OES_texture_half_float"),h!==null?h.HALF_FLOAT_OES:null);if(c===M1)return o.ALPHA;if(c===Ni)return o.RGBA;if(c===E1)return o.LUMINANCE;if(c===b1)return o.LUMINANCE_ALPHA;if(c===Wr)return o.DEPTH_COMPONENT;if(c===go)return o.DEPTH_STENCIL;if(c===pp)return h=t.get("EXT_sRGB"),h!==null?h.SRGB_ALPHA_EXT:null;if(c===T1)return o.RED;if(c===Ax)return o.RED_INTEGER;if(c===A1)return o.RG;if(c===wx)return o.RG_INTEGER;if(c===Rx)return o.RGBA_INTEGER;if(c===Ad||c===wd||c===Rd||c===Cd)if(p===gn)if(h=t.get("WEBGL_compressed_texture_s3tc_srgb"),h!==null){if(c===Ad)return h.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(c===wd)return h.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(c===Rd)return h.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(c===Cd)return h.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(h=t.get("WEBGL_compressed_texture_s3tc"),h!==null){if(c===Ad)return h.COMPRESSED_RGB_S3TC_DXT1_EXT;if(c===wd)return h.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(c===Rd)return h.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(c===Cd)return h.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(c===s_||c===o_||c===l_||c===u_)if(h=t.get("WEBGL_compressed_texture_pvrtc"),h!==null){if(c===s_)return h.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(c===o_)return h.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(c===l_)return h.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(c===u_)return h.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(c===w1)return h=t.get("WEBGL_compressed_texture_etc1"),h!==null?h.COMPRESSED_RGB_ETC1_WEBGL:null;if(c===c_||c===f_)if(h=t.get("WEBGL_compressed_texture_etc"),h!==null){if(c===c_)return p===gn?h.COMPRESSED_SRGB8_ETC2:h.COMPRESSED_RGB8_ETC2;if(c===f_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:h.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(c===h_||c===d_||c===p_||c===m_||c===g_||c===v_||c===__||c===y_||c===x_||c===S_||c===M_||c===E_||c===b_||c===T_)if(h=t.get("WEBGL_compressed_texture_astc"),h!==null){if(c===h_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:h.COMPRESSED_RGBA_ASTC_4x4_KHR;if(c===d_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:h.COMPRESSED_RGBA_ASTC_5x4_KHR;if(c===p_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:h.COMPRESSED_RGBA_ASTC_5x5_KHR;if(c===m_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:h.COMPRESSED_RGBA_ASTC_6x5_KHR;if(c===g_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:h.COMPRESSED_RGBA_ASTC_6x6_KHR;if(c===v_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:h.COMPRESSED_RGBA_ASTC_8x5_KHR;if(c===__)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:h.COMPRESSED_RGBA_ASTC_8x6_KHR;if(c===y_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:h.COMPRESSED_RGBA_ASTC_8x8_KHR;if(c===x_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:h.COMPRESSED_RGBA_ASTC_10x5_KHR;if(c===S_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:h.COMPRESSED_RGBA_ASTC_10x6_KHR;if(c===M_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:h.COMPRESSED_RGBA_ASTC_10x8_KHR;if(c===E_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:h.COMPRESSED_RGBA_ASTC_10x10_KHR;if(c===b_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:h.COMPRESSED_RGBA_ASTC_12x10_KHR;if(c===T_)return p===gn?h.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:h.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(c===Dd||c===A_||c===w_)if(h=t.get("EXT_texture_compression_bptc"),h!==null){if(c===Dd)return p===gn?h.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:h.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(c===A_)return h.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(c===w_)return h.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(c===R1||c===R_||c===C_||c===D_)if(h=t.get("EXT_texture_compression_rgtc"),h!==null){if(c===Dd)return h.COMPRESSED_RED_RGTC1_EXT;if(c===R_)return h.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(c===C_)return h.COMPRESSED_RED_GREEN_RGTC2_EXT;if(c===D_)return h.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return c===Xr?r?o.UNSIGNED_INT_24_8:(h=t.get("WEBGL_depth_texture"),h!==null?h.UNSIGNED_INT_24_8_WEBGL:null):o[c]!==void 0?o[c]:null}return{convert:l}}class kR extends oi{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Cn extends Pn{constructor(){super(),this.isGroup=!0,this.type="Group"}}const XR={type:"move"};class $d{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Cn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Cn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new te,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new te),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Cn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new te,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new te),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const i=this._hand;if(i)for(const r of t.hand.values())this._getHandJoint(i,r)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,i,r){let l=null,c=null,d=null;const h=this._targetRay,p=this._grip,v=this._hand;if(t&&i.session.visibilityState!=="visible-blurred"){if(v&&t.hand){d=!0;for(const A of t.hand.values()){const S=i.getJointPose(A,r),x=this._getHandJoint(v,A);S!==null&&(x.matrix.fromArray(S.transform.matrix),x.matrix.decompose(x.position,x.rotation,x.scale),x.matrixWorldNeedsUpdate=!0,x.jointRadius=S.radius),x.visible=S!==null}const g=v.joints["index-finger-tip"],m=v.joints["thumb-tip"],_=g.position.distanceTo(m.position),M=.02,b=.005;v.inputState.pinching&&_>M+b?(v.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!v.inputState.pinching&&_<=M-b&&(v.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else p!==null&&t.gripSpace&&(c=i.getPose(t.gripSpace,r),c!==null&&(p.matrix.fromArray(c.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,c.linearVelocity?(p.hasLinearVelocity=!0,p.linearVelocity.copy(c.linearVelocity)):p.hasLinearVelocity=!1,c.angularVelocity?(p.hasAngularVelocity=!0,p.angularVelocity.copy(c.angularVelocity)):p.hasAngularVelocity=!1));h!==null&&(l=i.getPose(t.targetRaySpace,r),l===null&&c!==null&&(l=c),l!==null&&(h.matrix.fromArray(l.transform.matrix),h.matrix.decompose(h.position,h.rotation,h.scale),h.matrixWorldNeedsUpdate=!0,l.linearVelocity?(h.hasLinearVelocity=!0,h.linearVelocity.copy(l.linearVelocity)):h.hasLinearVelocity=!1,l.angularVelocity?(h.hasAngularVelocity=!0,h.angularVelocity.copy(l.angularVelocity)):h.hasAngularVelocity=!1,this.dispatchEvent(XR)))}return h!==null&&(h.visible=l!==null),p!==null&&(p.visible=c!==null),v!==null&&(v.visible=d!==null),this}_getHandJoint(t,i){if(t.joints[i.jointName]===void 0){const r=new Cn;r.matrixAutoUpdate=!1,r.visible=!1,t.joints[i.jointName]=r,t.add(r)}return t.joints[i.jointName]}}class Kx extends On{constructor(t,i,r,l,c,d,h,p,v,g){if(g=g!==void 0?g:Wr,g!==Wr&&g!==go)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");r===void 0&&g===Wr&&(r=ur),r===void 0&&g===go&&(r=Xr),super(null,l,c,d,h,p,g,r,v),this.isDepthTexture=!0,this.image={width:t,height:i},this.magFilter=h!==void 0?h:en,this.minFilter=p!==void 0?p:en,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const i=super.toJSON(t);return this.compareFunction!==null&&(i.compareFunction=this.compareFunction),i}}class WR extends Qr{constructor(t,i){super();const r=this;let l=null,c=1,d=null,h="local-floor",p=1,v=null,g=null,m=null,_=null,M=null,b=null;const A=i.getContextAttributes();let S=null,x=null;const z=[],D=[],O=new oi;O.layers.enable(1),O.viewport=new Qt;const B=new oi;B.layers.enable(2),B.viewport=new Qt;const H=[O,B],C=new kR;C.layers.enable(1),C.layers.enable(2);let J=null,R=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(re){let se=z[re];return se===void 0&&(se=new $d,z[re]=se),se.getTargetRaySpace()},this.getControllerGrip=function(re){let se=z[re];return se===void 0&&(se=new $d,z[re]=se),se.getGripSpace()},this.getHand=function(re){let se=z[re];return se===void 0&&(se=new $d,z[re]=se),se.getHandSpace()};function N(re){const se=D.indexOf(re.inputSource);if(se===-1)return;const Oe=z[se];Oe!==void 0&&(Oe.update(re.inputSource,re.frame,v||d),Oe.dispatchEvent({type:re.type,data:re.inputSource}))}function he(){l.removeEventListener("select",N),l.removeEventListener("selectstart",N),l.removeEventListener("selectend",N),l.removeEventListener("squeeze",N),l.removeEventListener("squeezestart",N),l.removeEventListener("squeezeend",N),l.removeEventListener("end",he),l.removeEventListener("inputsourceschange",oe);for(let re=0;re<z.length;re++){const se=D[re];se!==null&&(D[re]=null,z[re].disconnect(se))}J=null,R=null,t.setRenderTarget(S),M=null,_=null,m=null,l=null,x=null,fe.stop(),r.isPresenting=!1,r.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(re){c=re,r.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(re){h=re,r.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return v||d},this.setReferenceSpace=function(re){v=re},this.getBaseLayer=function(){return _!==null?_:M},this.getBinding=function(){return m},this.getFrame=function(){return b},this.getSession=function(){return l},this.setSession=async function(re){if(l=re,l!==null){if(S=t.getRenderTarget(),l.addEventListener("select",N),l.addEventListener("selectstart",N),l.addEventListener("selectend",N),l.addEventListener("squeeze",N),l.addEventListener("squeezestart",N),l.addEventListener("squeezeend",N),l.addEventListener("end",he),l.addEventListener("inputsourceschange",oe),A.xrCompatible!==!0&&await i.makeXRCompatible(),l.renderState.layers===void 0||t.capabilities.isWebGL2===!1){const se={antialias:l.renderState.layers===void 0?A.antialias:!0,alpha:!0,depth:A.depth,stencil:A.stencil,framebufferScaleFactor:c};M=new XRWebGLLayer(l,i,se),l.updateRenderState({baseLayer:M}),x=new wa(M.framebufferWidth,M.framebufferHeight,{format:Ni,type:fr,colorSpace:t.outputColorSpace,stencilBuffer:A.stencil})}else{let se=null,Oe=null,L=null;A.depth&&(L=A.stencil?i.DEPTH24_STENCIL8:i.DEPTH_COMPONENT24,se=A.stencil?go:Wr,Oe=A.stencil?Xr:ur);const K={colorFormat:i.RGBA8,depthFormat:L,scaleFactor:c};m=new XRWebGLBinding(l,i),_=m.createProjectionLayer(K),l.updateRenderState({layers:[_]}),x=new wa(_.textureWidth,_.textureHeight,{format:Ni,type:fr,depthTexture:new Kx(_.textureWidth,_.textureHeight,Oe,void 0,void 0,void 0,void 0,void 0,void 0,se),stencilBuffer:A.stencil,colorSpace:t.outputColorSpace,samples:A.antialias?4:0});const Te=t.properties.get(x);Te.__ignoreDepthValues=_.ignoreDepthValues}x.isXRRenderTarget=!0,this.setFoveation(p),v=null,d=await l.requestReferenceSpace(h),fe.setContext(l),fe.start(),r.isPresenting=!0,r.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(l!==null)return l.environmentBlendMode};function oe(re){for(let se=0;se<re.removed.length;se++){const Oe=re.removed[se],L=D.indexOf(Oe);L>=0&&(D[L]=null,z[L].disconnect(Oe))}for(let se=0;se<re.added.length;se++){const Oe=re.added[se];let L=D.indexOf(Oe);if(L===-1){for(let Te=0;Te<z.length;Te++)if(Te>=D.length){D.push(Oe),L=Te;break}else if(D[Te]===null){D[Te]=Oe,L=Te;break}if(L===-1)break}const K=z[L];K&&K.connect(Oe)}}const W=new te,ie=new te;function $(re,se,Oe){W.setFromMatrixPosition(se.matrixWorld),ie.setFromMatrixPosition(Oe.matrixWorld);const L=W.distanceTo(ie),K=se.projectionMatrix.elements,Te=Oe.projectionMatrix.elements,k=K[14]/(K[10]-1),pe=K[14]/(K[10]+1),be=(K[9]+1)/K[5],He=(K[9]-1)/K[5],Ae=(K[8]-1)/K[0],j=(Te[8]+1)/Te[0],Re=k*Ae,Ue=k*j,_e=L/(-Ae+j),De=_e*-Ae;se.matrixWorld.decompose(re.position,re.quaternion,re.scale),re.translateX(De),re.translateZ(_e),re.matrixWorld.compose(re.position,re.quaternion,re.scale),re.matrixWorldInverse.copy(re.matrixWorld).invert();const Ke=k+_e,Be=pe+_e,$e=Re-De,ht=Ue+(L-De),Pt=be*pe/Be*Ke,Kt=He*pe/Be*Ke;re.projectionMatrix.makePerspective($e,ht,Pt,Kt,Ke,Be),re.projectionMatrixInverse.copy(re.projectionMatrix).invert()}function X(re,se){se===null?re.matrixWorld.copy(re.matrix):re.matrixWorld.multiplyMatrices(se.matrixWorld,re.matrix),re.matrixWorldInverse.copy(re.matrixWorld).invert()}this.updateCamera=function(re){if(l===null)return;C.near=B.near=O.near=re.near,C.far=B.far=O.far=re.far,(J!==C.near||R!==C.far)&&(l.updateRenderState({depthNear:C.near,depthFar:C.far}),J=C.near,R=C.far);const se=re.parent,Oe=C.cameras;X(C,se);for(let L=0;L<Oe.length;L++)X(Oe[L],se);Oe.length===2?$(C,O,B):C.projectionMatrix.copy(O.projectionMatrix),Y(re,C,se)};function Y(re,se,Oe){Oe===null?re.matrix.copy(se.matrixWorld):(re.matrix.copy(Oe.matrixWorld),re.matrix.invert(),re.matrix.multiply(se.matrixWorld)),re.matrix.decompose(re.position,re.quaternion,re.scale),re.updateMatrixWorld(!0),re.projectionMatrix.copy(se.projectionMatrix),re.projectionMatrixInverse.copy(se.projectionMatrixInverse),re.isPerspectiveCamera&&(re.fov=mp*2*Math.atan(1/re.projectionMatrix.elements[5]),re.zoom=1)}this.getCamera=function(){return C},this.getFoveation=function(){if(!(_===null&&M===null))return p},this.setFoveation=function(re){p=re,_!==null&&(_.fixedFoveation=re),M!==null&&M.fixedFoveation!==void 0&&(M.fixedFoveation=re)};let ee=null;function xe(re,se){if(g=se.getViewerPose(v||d),b=se,g!==null){const Oe=g.views;M!==null&&(t.setRenderTargetFramebuffer(x,M.framebuffer),t.setRenderTarget(x));let L=!1;Oe.length!==C.cameras.length&&(C.cameras.length=0,L=!0);for(let K=0;K<Oe.length;K++){const Te=Oe[K];let k=null;if(M!==null)k=M.getViewport(Te);else{const be=m.getViewSubImage(_,Te);k=be.viewport,K===0&&(t.setRenderTargetTextures(x,be.colorTexture,_.ignoreDepthValues?void 0:be.depthStencilTexture),t.setRenderTarget(x))}let pe=H[K];pe===void 0&&(pe=new oi,pe.layers.enable(K),pe.viewport=new Qt,H[K]=pe),pe.matrix.fromArray(Te.transform.matrix),pe.matrix.decompose(pe.position,pe.quaternion,pe.scale),pe.projectionMatrix.fromArray(Te.projectionMatrix),pe.projectionMatrixInverse.copy(pe.projectionMatrix).invert(),pe.viewport.set(k.x,k.y,k.width,k.height),K===0&&(C.matrix.copy(pe.matrix),C.matrix.decompose(C.position,C.quaternion,C.scale)),L===!0&&C.cameras.push(pe)}}for(let Oe=0;Oe<z.length;Oe++){const L=D[Oe],K=z[Oe];L!==null&&K!==void 0&&K.update(L,se,v||d)}ee&&ee(re,se),se.detectedPlanes&&r.dispatchEvent({type:"planesdetected",data:se}),b=null}const fe=new Xx;fe.setAnimationLoop(xe),this.setAnimationLoop=function(re){ee=re},this.dispose=function(){}}}function qR(o,t){function i(S,x){S.matrixAutoUpdate===!0&&S.updateMatrix(),x.value.copy(S.matrix)}function r(S,x){x.color.getRGB(S.fogColor.value,Gx(o)),x.isFog?(S.fogNear.value=x.near,S.fogFar.value=x.far):x.isFogExp2&&(S.fogDensity.value=x.density)}function l(S,x,z,D,O){x.isMeshBasicMaterial||x.isMeshLambertMaterial?c(S,x):x.isMeshToonMaterial?(c(S,x),m(S,x)):x.isMeshPhongMaterial?(c(S,x),g(S,x)):x.isMeshStandardMaterial?(c(S,x),_(S,x),x.isMeshPhysicalMaterial&&M(S,x,O)):x.isMeshMatcapMaterial?(c(S,x),b(S,x)):x.isMeshDepthMaterial?c(S,x):x.isMeshDistanceMaterial?(c(S,x),A(S,x)):x.isMeshNormalMaterial?c(S,x):x.isLineBasicMaterial?(d(S,x),x.isLineDashedMaterial&&h(S,x)):x.isPointsMaterial?p(S,x,z,D):x.isSpriteMaterial?v(S,x):x.isShadowMaterial?(S.color.value.copy(x.color),S.opacity.value=x.opacity):x.isShaderMaterial&&(x.uniformsNeedUpdate=!1)}function c(S,x){S.opacity.value=x.opacity,x.color&&S.diffuse.value.copy(x.color),x.emissive&&S.emissive.value.copy(x.emissive).multiplyScalar(x.emissiveIntensity),x.map&&(S.map.value=x.map,i(x.map,S.mapTransform)),x.alphaMap&&(S.alphaMap.value=x.alphaMap,i(x.alphaMap,S.alphaMapTransform)),x.bumpMap&&(S.bumpMap.value=x.bumpMap,i(x.bumpMap,S.bumpMapTransform),S.bumpScale.value=x.bumpScale,x.side===Qn&&(S.bumpScale.value*=-1)),x.normalMap&&(S.normalMap.value=x.normalMap,i(x.normalMap,S.normalMapTransform),S.normalScale.value.copy(x.normalScale),x.side===Qn&&S.normalScale.value.negate()),x.displacementMap&&(S.displacementMap.value=x.displacementMap,i(x.displacementMap,S.displacementMapTransform),S.displacementScale.value=x.displacementScale,S.displacementBias.value=x.displacementBias),x.emissiveMap&&(S.emissiveMap.value=x.emissiveMap,i(x.emissiveMap,S.emissiveMapTransform)),x.specularMap&&(S.specularMap.value=x.specularMap,i(x.specularMap,S.specularMapTransform)),x.alphaTest>0&&(S.alphaTest.value=x.alphaTest);const z=t.get(x).envMap;if(z&&(S.envMap.value=z,S.flipEnvMap.value=z.isCubeTexture&&z.isRenderTargetTexture===!1?-1:1,S.reflectivity.value=x.reflectivity,S.ior.value=x.ior,S.refractionRatio.value=x.refractionRatio),x.lightMap){S.lightMap.value=x.lightMap;const D=o._useLegacyLights===!0?Math.PI:1;S.lightMapIntensity.value=x.lightMapIntensity*D,i(x.lightMap,S.lightMapTransform)}x.aoMap&&(S.aoMap.value=x.aoMap,S.aoMapIntensity.value=x.aoMapIntensity,i(x.aoMap,S.aoMapTransform))}function d(S,x){S.diffuse.value.copy(x.color),S.opacity.value=x.opacity,x.map&&(S.map.value=x.map,i(x.map,S.mapTransform))}function h(S,x){S.dashSize.value=x.dashSize,S.totalSize.value=x.dashSize+x.gapSize,S.scale.value=x.scale}function p(S,x,z,D){S.diffuse.value.copy(x.color),S.opacity.value=x.opacity,S.size.value=x.size*z,S.scale.value=D*.5,x.map&&(S.map.value=x.map,i(x.map,S.uvTransform)),x.alphaMap&&(S.alphaMap.value=x.alphaMap,i(x.alphaMap,S.alphaMapTransform)),x.alphaTest>0&&(S.alphaTest.value=x.alphaTest)}function v(S,x){S.diffuse.value.copy(x.color),S.opacity.value=x.opacity,S.rotation.value=x.rotation,x.map&&(S.map.value=x.map,i(x.map,S.mapTransform)),x.alphaMap&&(S.alphaMap.value=x.alphaMap,i(x.alphaMap,S.alphaMapTransform)),x.alphaTest>0&&(S.alphaTest.value=x.alphaTest)}function g(S,x){S.specular.value.copy(x.specular),S.shininess.value=Math.max(x.shininess,1e-4)}function m(S,x){x.gradientMap&&(S.gradientMap.value=x.gradientMap)}function _(S,x){S.metalness.value=x.metalness,x.metalnessMap&&(S.metalnessMap.value=x.metalnessMap,i(x.metalnessMap,S.metalnessMapTransform)),S.roughness.value=x.roughness,x.roughnessMap&&(S.roughnessMap.value=x.roughnessMap,i(x.roughnessMap,S.roughnessMapTransform)),t.get(x).envMap&&(S.envMapIntensity.value=x.envMapIntensity)}function M(S,x,z){S.ior.value=x.ior,x.sheen>0&&(S.sheenColor.value.copy(x.sheenColor).multiplyScalar(x.sheen),S.sheenRoughness.value=x.sheenRoughness,x.sheenColorMap&&(S.sheenColorMap.value=x.sheenColorMap,i(x.sheenColorMap,S.sheenColorMapTransform)),x.sheenRoughnessMap&&(S.sheenRoughnessMap.value=x.sheenRoughnessMap,i(x.sheenRoughnessMap,S.sheenRoughnessMapTransform))),x.clearcoat>0&&(S.clearcoat.value=x.clearcoat,S.clearcoatRoughness.value=x.clearcoatRoughness,x.clearcoatMap&&(S.clearcoatMap.value=x.clearcoatMap,i(x.clearcoatMap,S.clearcoatMapTransform)),x.clearcoatRoughnessMap&&(S.clearcoatRoughnessMap.value=x.clearcoatRoughnessMap,i(x.clearcoatRoughnessMap,S.clearcoatRoughnessMapTransform)),x.clearcoatNormalMap&&(S.clearcoatNormalMap.value=x.clearcoatNormalMap,i(x.clearcoatNormalMap,S.clearcoatNormalMapTransform),S.clearcoatNormalScale.value.copy(x.clearcoatNormalScale),x.side===Qn&&S.clearcoatNormalScale.value.negate())),x.iridescence>0&&(S.iridescence.value=x.iridescence,S.iridescenceIOR.value=x.iridescenceIOR,S.iridescenceThicknessMinimum.value=x.iridescenceThicknessRange[0],S.iridescenceThicknessMaximum.value=x.iridescenceThicknessRange[1],x.iridescenceMap&&(S.iridescenceMap.value=x.iridescenceMap,i(x.iridescenceMap,S.iridescenceMapTransform)),x.iridescenceThicknessMap&&(S.iridescenceThicknessMap.value=x.iridescenceThicknessMap,i(x.iridescenceThicknessMap,S.iridescenceThicknessMapTransform))),x.transmission>0&&(S.transmission.value=x.transmission,S.transmissionSamplerMap.value=z.texture,S.transmissionSamplerSize.value.set(z.width,z.height),x.transmissionMap&&(S.transmissionMap.value=x.transmissionMap,i(x.transmissionMap,S.transmissionMapTransform)),S.thickness.value=x.thickness,x.thicknessMap&&(S.thicknessMap.value=x.thicknessMap,i(x.thicknessMap,S.thicknessMapTransform)),S.attenuationDistance.value=x.attenuationDistance,S.attenuationColor.value.copy(x.attenuationColor)),x.anisotropy>0&&(S.anisotropyVector.value.set(x.anisotropy*Math.cos(x.anisotropyRotation),x.anisotropy*Math.sin(x.anisotropyRotation)),x.anisotropyMap&&(S.anisotropyMap.value=x.anisotropyMap,i(x.anisotropyMap,S.anisotropyMapTransform))),S.specularIntensity.value=x.specularIntensity,S.specularColor.value.copy(x.specularColor),x.specularColorMap&&(S.specularColorMap.value=x.specularColorMap,i(x.specularColorMap,S.specularColorMapTransform)),x.specularIntensityMap&&(S.specularIntensityMap.value=x.specularIntensityMap,i(x.specularIntensityMap,S.specularIntensityMapTransform))}function b(S,x){x.matcap&&(S.matcap.value=x.matcap)}function A(S,x){const z=t.get(x).light;S.referencePosition.value.setFromMatrixPosition(z.matrixWorld),S.nearDistance.value=z.shadow.camera.near,S.farDistance.value=z.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:l}}function YR(o,t,i,r){let l={},c={},d=[];const h=i.isWebGL2?o.getParameter(o.MAX_UNIFORM_BUFFER_BINDINGS):0;function p(z,D){const O=D.program;r.uniformBlockBinding(z,O)}function v(z,D){let O=l[z.id];O===void 0&&(b(z),O=g(z),l[z.id]=O,z.addEventListener("dispose",S));const B=D.program;r.updateUBOMapping(z,B);const H=t.render.frame;c[z.id]!==H&&(_(z),c[z.id]=H)}function g(z){const D=m();z.__bindingPointIndex=D;const O=o.createBuffer(),B=z.__size,H=z.usage;return o.bindBuffer(o.UNIFORM_BUFFER,O),o.bufferData(o.UNIFORM_BUFFER,B,H),o.bindBuffer(o.UNIFORM_BUFFER,null),o.bindBufferBase(o.UNIFORM_BUFFER,D,O),O}function m(){for(let z=0;z<h;z++)if(d.indexOf(z)===-1)return d.push(z),z;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function _(z){const D=l[z.id],O=z.uniforms,B=z.__cache;o.bindBuffer(o.UNIFORM_BUFFER,D);for(let H=0,C=O.length;H<C;H++){const J=O[H];if(M(J,H,B)===!0){const R=J.__offset,N=Array.isArray(J.value)?J.value:[J.value];let he=0;for(let oe=0;oe<N.length;oe++){const W=N[oe],ie=A(W);typeof W=="number"?(J.__data[0]=W,o.bufferSubData(o.UNIFORM_BUFFER,R+he,J.__data)):W.isMatrix3?(J.__data[0]=W.elements[0],J.__data[1]=W.elements[1],J.__data[2]=W.elements[2],J.__data[3]=W.elements[0],J.__data[4]=W.elements[3],J.__data[5]=W.elements[4],J.__data[6]=W.elements[5],J.__data[7]=W.elements[0],J.__data[8]=W.elements[6],J.__data[9]=W.elements[7],J.__data[10]=W.elements[8],J.__data[11]=W.elements[0]):(W.toArray(J.__data,he),he+=ie.storage/Float32Array.BYTES_PER_ELEMENT)}o.bufferSubData(o.UNIFORM_BUFFER,R,J.__data)}}o.bindBuffer(o.UNIFORM_BUFFER,null)}function M(z,D,O){const B=z.value;if(O[D]===void 0){if(typeof B=="number")O[D]=B;else{const H=Array.isArray(B)?B:[B],C=[];for(let J=0;J<H.length;J++)C.push(H[J].clone());O[D]=C}return!0}else if(typeof B=="number"){if(O[D]!==B)return O[D]=B,!0}else{const H=Array.isArray(O[D])?O[D]:[O[D]],C=Array.isArray(B)?B:[B];for(let J=0;J<H.length;J++){const R=H[J];if(R.equals(C[J])===!1)return R.copy(C[J]),!0}}return!1}function b(z){const D=z.uniforms;let O=0;const B=16;let H=0;for(let C=0,J=D.length;C<J;C++){const R=D[C],N={boundary:0,storage:0},he=Array.isArray(R.value)?R.value:[R.value];for(let oe=0,W=he.length;oe<W;oe++){const ie=he[oe],$=A(ie);N.boundary+=$.boundary,N.storage+=$.storage}if(R.__data=new Float32Array(N.storage/Float32Array.BYTES_PER_ELEMENT),R.__offset=O,C>0){H=O%B;const oe=B-H;H!==0&&oe-N.boundary<0&&(O+=B-H,R.__offset=O)}O+=N.storage}return H=O%B,H>0&&(O+=B-H),z.__size=O,z.__cache={},this}function A(z){const D={boundary:0,storage:0};return typeof z=="number"?(D.boundary=4,D.storage=4):z.isVector2?(D.boundary=8,D.storage=8):z.isVector3||z.isColor?(D.boundary=16,D.storage=12):z.isVector4?(D.boundary=16,D.storage=16):z.isMatrix3?(D.boundary=48,D.storage=48):z.isMatrix4?(D.boundary=64,D.storage=64):z.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",z),D}function S(z){const D=z.target;D.removeEventListener("dispose",S);const O=d.indexOf(D.__bindingPointIndex);d.splice(O,1),o.deleteBuffer(l[D.id]),delete l[D.id],delete c[D.id]}function x(){for(const z in l)o.deleteBuffer(l[z]);d=[],l={},c={}}return{bind:p,update:v,dispose:x}}class Jx{constructor(t={}){const{canvas:i=j1(),context:r=null,depth:l=!0,stencil:c=!0,alpha:d=!1,antialias:h=!1,premultipliedAlpha:p=!0,preserveDrawingBuffer:v=!1,powerPreference:g="default",failIfMajorPerformanceCaveat:m=!1}=t;this.isWebGLRenderer=!0;let _;r!==null?_=r.getContextAttributes().alpha:_=d;const M=new Uint32Array(4),b=new Int32Array(4);let A=null,S=null;const x=[],z=[];this.domElement=i,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.outputColorSpace=Zt,this._useLegacyLights=!1,this.toneMapping=cr,this.toneMappingExposure=1;const D=this;let O=!1,B=0,H=0,C=null,J=-1,R=null;const N=new Qt,he=new Qt;let oe=null;const W=new Tt(0);let ie=0,$=i.width,X=i.height,Y=1,ee=null,xe=null;const fe=new Qt(0,0,$,X),re=new Qt(0,0,$,X);let se=!1;const Oe=new wp;let L=!1,K=!1,Te=null;const k=new ln,pe=new Qe,be=new te,He={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Ae(){return C===null?Y:1}let j=r;function Re(U,ue){for(let Se=0;Se<U.length;Se++){const ce=U[Se],ye=i.getContext(ce,ue);if(ye!==null)return ye}return null}try{const U={alpha:!0,depth:l,stencil:c,antialias:h,premultipliedAlpha:p,preserveDrawingBuffer:v,powerPreference:g,failIfMajorPerformanceCaveat:m};if("setAttribute"in i&&i.setAttribute("data-engine",`three.js r${bp}`),i.addEventListener("webglcontextlost",ke,!1),i.addEventListener("webglcontextrestored",ge,!1),i.addEventListener("webglcontextcreationerror",Le,!1),j===null){const ue=["webgl2","webgl","experimental-webgl"];if(D.isWebGL1Renderer===!0&&ue.shift(),j=Re(ue,U),j===null)throw Re(ue)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&j instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),j.getShaderPrecisionFormat===void 0&&(j.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(U){throw console.error("THREE.WebGLRenderer: "+U.message),U}let Ue,_e,De,Ke,Be,$e,ht,Pt,Kt,P,w,de,Ne,Ce,Pe,qe,ze,me,F,we,je,Fe,Ve,rt;function vt(){Ue=new rw(j),_e=new $2(j,Ue,t),Ue.init(_e),Fe=new jR(j,Ue,_e),De=new HR(j,Ue,_e),Ke=new lw(j),Be=new AR,$e=new GR(j,Ue,De,Be,_e,Fe,Ke),ht=new tw(D),Pt=new aw(D),Kt=new _T(j,_e),Ve=new K2(j,Ue,Kt,_e),P=new sw(j,Kt,Ke,Ve),w=new hw(j,P,Kt,Ke),F=new fw(j,_e,$e),qe=new ew(Be),de=new TR(D,ht,Pt,Ue,_e,Ve,qe),Ne=new qR(D,Be),Ce=new RR,Pe=new OR(Ue,_e),me=new Q2(D,ht,Pt,De,w,_,p),ze=new FR(D,w,_e),rt=new YR(j,Ke,_e,De),we=new J2(j,Ue,Ke,_e),je=new ow(j,Ue,Ke,_e),Ke.programs=de.programs,D.capabilities=_e,D.extensions=Ue,D.properties=Be,D.renderLists=Ce,D.shadowMap=ze,D.state=De,D.info=Ke}vt();const V=new WR(D,j);this.xr=V,this.getContext=function(){return j},this.getContextAttributes=function(){return j.getContextAttributes()},this.forceContextLoss=function(){const U=Ue.get("WEBGL_lose_context");U&&U.loseContext()},this.forceContextRestore=function(){const U=Ue.get("WEBGL_lose_context");U&&U.restoreContext()},this.getPixelRatio=function(){return Y},this.setPixelRatio=function(U){U!==void 0&&(Y=U,this.setSize($,X,!1))},this.getSize=function(U){return U.set($,X)},this.setSize=function(U,ue,Se=!0){if(V.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}$=U,X=ue,i.width=Math.floor(U*Y),i.height=Math.floor(ue*Y),Se===!0&&(i.style.width=U+"px",i.style.height=ue+"px"),this.setViewport(0,0,U,ue)},this.getDrawingBufferSize=function(U){return U.set($*Y,X*Y).floor()},this.setDrawingBufferSize=function(U,ue,Se){$=U,X=ue,Y=Se,i.width=Math.floor(U*Se),i.height=Math.floor(ue*Se),this.setViewport(0,0,U,ue)},this.getCurrentViewport=function(U){return U.copy(N)},this.getViewport=function(U){return U.copy(fe)},this.setViewport=function(U,ue,Se,ce){U.isVector4?fe.set(U.x,U.y,U.z,U.w):fe.set(U,ue,Se,ce),De.viewport(N.copy(fe).multiplyScalar(Y).floor())},this.getScissor=function(U){return U.copy(re)},this.setScissor=function(U,ue,Se,ce){U.isVector4?re.set(U.x,U.y,U.z,U.w):re.set(U,ue,Se,ce),De.scissor(he.copy(re).multiplyScalar(Y).floor())},this.getScissorTest=function(){return se},this.setScissorTest=function(U){De.setScissorTest(se=U)},this.setOpaqueSort=function(U){ee=U},this.setTransparentSort=function(U){xe=U},this.getClearColor=function(U){return U.copy(me.getClearColor())},this.setClearColor=function(){me.setClearColor.apply(me,arguments)},this.getClearAlpha=function(){return me.getClearAlpha()},this.setClearAlpha=function(){me.setClearAlpha.apply(me,arguments)},this.clear=function(U=!0,ue=!0,Se=!0){let ce=0;if(U){let ye=!1;if(C!==null){const Ye=C.texture.format;ye=Ye===Rx||Ye===wx||Ye===Ax}if(ye){const Ye=C.texture.type,et=Ye===fr||Ye===ur||Ye===Tp||Ye===Xr||Ye===bx||Ye===Tx,it=me.getClearColor(),at=me.getClearAlpha(),ct=it.r,tt=it.g,ot=it.b;et?(M[0]=ct,M[1]=tt,M[2]=ot,M[3]=at,j.clearBufferuiv(j.COLOR,0,M)):(b[0]=ct,b[1]=tt,b[2]=ot,b[3]=at,j.clearBufferiv(j.COLOR,0,b))}else ce|=j.COLOR_BUFFER_BIT}ue&&(ce|=j.DEPTH_BUFFER_BIT),Se&&(ce|=j.STENCIL_BUFFER_BIT),j.clear(ce)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){i.removeEventListener("webglcontextlost",ke,!1),i.removeEventListener("webglcontextrestored",ge,!1),i.removeEventListener("webglcontextcreationerror",Le,!1),Ce.dispose(),Pe.dispose(),Be.dispose(),ht.dispose(),Pt.dispose(),w.dispose(),Ve.dispose(),rt.dispose(),de.dispose(),V.dispose(),V.removeEventListener("sessionstart",wt),V.removeEventListener("sessionend",Xt),Te&&(Te.dispose(),Te=null),Wt.stop()};function ke(U){U.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),O=!0}function ge(){console.log("THREE.WebGLRenderer: Context Restored."),O=!1;const U=Ke.autoReset,ue=ze.enabled,Se=ze.autoUpdate,ce=ze.needsUpdate,ye=ze.type;vt(),Ke.autoReset=U,ze.enabled=ue,ze.autoUpdate=Se,ze.needsUpdate=ce,ze.type=ye}function Le(U){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",U.statusMessage)}function Ie(U){const ue=U.target;ue.removeEventListener("dispose",Ie),dt(ue)}function dt(U){Et(U),Be.remove(U)}function Et(U){const ue=Be.get(U).programs;ue!==void 0&&(ue.forEach(function(Se){de.releaseProgram(Se)}),U.isShaderMaterial&&de.releaseShaderCache(U))}this.renderBufferDirect=function(U,ue,Se,ce,ye,Ye){ue===null&&(ue=He);const et=ye.isMesh&&ye.matrixWorld.determinant()<0,it=$i(U,ue,Se,ce,ye);De.setMaterial(ce,et);let at=Se.index,ct=1;if(ce.wireframe===!0){if(at=P.getWireframeAttribute(Se),at===void 0)return;ct=2}const tt=Se.drawRange,ot=Se.attributes.position;let kt=tt.start*ct,Rt=(tt.start+tt.count)*ct;Ye!==null&&(kt=Math.max(kt,Ye.start*ct),Rt=Math.min(Rt,(Ye.start+Ye.count)*ct)),at!==null?(kt=Math.max(kt,0),Rt=Math.min(Rt,at.count)):ot!=null&&(kt=Math.max(kt,0),Rt=Math.min(Rt,ot.count));const Dt=Rt-kt;if(Dt<0||Dt===1/0)return;Ve.setup(ye,ce,it,Se,at);let qt,Bt=we;if(at!==null&&(qt=Kt.get(at),Bt=je,Bt.setIndex(qt)),ye.isMesh)ce.wireframe===!0?(De.setLineWidth(ce.wireframeLinewidth*Ae()),Bt.setMode(j.LINES)):Bt.setMode(j.TRIANGLES);else if(ye.isLine){let pt=ce.linewidth;pt===void 0&&(pt=1),De.setLineWidth(pt*Ae()),ye.isLineSegments?Bt.setMode(j.LINES):ye.isLineLoop?Bt.setMode(j.LINE_LOOP):Bt.setMode(j.LINE_STRIP)}else ye.isPoints?Bt.setMode(j.POINTS):ye.isSprite&&Bt.setMode(j.TRIANGLES);if(ye.isInstancedMesh)Bt.renderInstances(kt,Dt,ye.count);else if(Se.isInstancedBufferGeometry){const pt=Se._maxInstanceCount!==void 0?Se._maxInstanceCount:1/0,xo=Math.min(Se.instanceCount,pt);Bt.renderInstances(kt,Dt,xo)}else Bt.render(kt,Dt)},this.compile=function(U,ue){function Se(ce,ye,Ye){ce.transparent===!0&&ce.side===Mi&&ce.forceSinglePass===!1?(ce.side=Qn,ce.needsUpdate=!0,Ji(ce,ye,Ye),ce.side=Qi,ce.needsUpdate=!0,Ji(ce,ye,Ye),ce.side=Mi):Ji(ce,ye,Ye)}S=Pe.get(U),S.init(),z.push(S),U.traverseVisible(function(ce){ce.isLight&&ce.layers.test(ue.layers)&&(S.pushLight(ce),ce.castShadow&&S.pushShadow(ce))}),S.setupLights(D._useLegacyLights),U.traverse(function(ce){const ye=ce.material;if(ye)if(Array.isArray(ye))for(let Ye=0;Ye<ye.length;Ye++){const et=ye[Ye];Se(et,U,ce)}else Se(ye,U,ce)}),z.pop(),S=null};let zt=null;function zn(U){zt&&zt(U)}function wt(){Wt.stop()}function Xt(){Wt.start()}const Wt=new Xx;Wt.setAnimationLoop(zn),typeof self<"u"&&Wt.setContext(self),this.setAnimationLoop=function(U){zt=U,V.setAnimationLoop(U),U===null?Wt.stop():Wt.start()},V.addEventListener("sessionstart",wt),V.addEventListener("sessionend",Xt),this.render=function(U,ue){if(ue!==void 0&&ue.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(O===!0)return;U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ue.parent===null&&ue.matrixWorldAutoUpdate===!0&&ue.updateMatrixWorld(),V.enabled===!0&&V.isPresenting===!0&&(V.cameraAutoUpdate===!0&&V.updateCamera(ue),ue=V.getCamera()),U.isScene===!0&&U.onBeforeRender(D,U,ue,C),S=Pe.get(U,z.length),S.init(),z.push(S),k.multiplyMatrices(ue.projectionMatrix,ue.matrixWorldInverse),Oe.setFromProjectionMatrix(k),K=this.localClippingEnabled,L=qe.init(this.clippingPlanes,K),A=Ce.get(U,x.length),A.init(),x.push(A),Dn(U,ue,0,D.sortObjects),A.finish(),D.sortObjects===!0&&A.sort(ee,xe),this.info.render.frame++,L===!0&&qe.beginShadows();const Se=S.state.shadowsArray;if(ze.render(Se,U,ue),L===!0&&qe.endShadows(),this.info.autoReset===!0&&this.info.reset(),me.render(A,U),S.setupLights(D._useLegacyLights),ue.isArrayCamera){const ce=ue.cameras;for(let ye=0,Ye=ce.length;ye<Ye;ye++){const et=ce[ye];Ll(A,U,et,et.viewport)}}else Ll(A,U,ue);C!==null&&($e.updateMultisampleRenderTarget(C),$e.updateRenderTargetMipmap(C)),U.isScene===!0&&U.onAfterRender(D,U,ue),Ve.resetDefaultState(),J=-1,R=null,z.pop(),z.length>0?S=z[z.length-1]:S=null,x.pop(),x.length>0?A=x[x.length-1]:A=null};function Dn(U,ue,Se,ce){if(U.visible===!1)return;if(U.layers.test(ue.layers)){if(U.isGroup)Se=U.renderOrder;else if(U.isLOD)U.autoUpdate===!0&&U.update(ue);else if(U.isLight)S.pushLight(U),U.castShadow&&S.pushShadow(U);else if(U.isSprite){if(!U.frustumCulled||Oe.intersectsSprite(U)){ce&&be.setFromMatrixPosition(U.matrixWorld).applyMatrix4(k);const et=w.update(U),it=U.material;it.visible&&A.push(U,et,it,Se,be.z,null)}}else if((U.isMesh||U.isLine||U.isPoints)&&(!U.frustumCulled||Oe.intersectsObject(U))){const et=w.update(U),it=U.material;if(ce&&(U.boundingSphere!==void 0?(U.boundingSphere===null&&U.computeBoundingSphere(),be.copy(U.boundingSphere.center)):(et.boundingSphere===null&&et.computeBoundingSphere(),be.copy(et.boundingSphere.center)),be.applyMatrix4(U.matrixWorld).applyMatrix4(k)),Array.isArray(it)){const at=et.groups;for(let ct=0,tt=at.length;ct<tt;ct++){const ot=at[ct],kt=it[ot.materialIndex];kt&&kt.visible&&A.push(U,et,kt,Se,be.z,ot)}}else it.visible&&A.push(U,et,it,Se,be.z,null)}}const Ye=U.children;for(let et=0,it=Ye.length;et<it;et++)Dn(Ye[et],ue,Se,ce)}function Ll(U,ue,Se,ce){const ye=U.opaque,Ye=U.transmissive,et=U.transparent;S.setupLightsView(Se),L===!0&&qe.setGlobalState(D.clippingPlanes,Se),Ye.length>0&&Wc(ye,Ye,ue,Se),ce&&De.viewport(N.copy(ce)),ye.length>0&&Kr(ye,ue,Se),Ye.length>0&&Kr(Ye,ue,Se),et.length>0&&Kr(et,ue,Se),De.buffers.depth.setTest(!0),De.buffers.depth.setMask(!0),De.buffers.color.setMask(!0),De.setPolygonOffset(!1)}function Wc(U,ue,Se,ce){const ye=_e.isWebGL2;Te===null&&(Te=new wa(1,1,{generateMipmaps:!0,type:Ue.has("EXT_color_buffer_half_float")?mo:fr,minFilter:wl,samples:ye?4:0})),D.getDrawingBufferSize(pe),ye?Te.setSize(pe.x,pe.y):Te.setSize(gp(pe.x),gp(pe.y));const Ye=D.getRenderTarget();D.setRenderTarget(Te),D.getClearColor(W),ie=D.getClearAlpha(),ie<1&&D.setClearColor(16777215,.5),D.clear();const et=D.toneMapping;D.toneMapping=cr,Kr(U,Se,ce),$e.updateMultisampleRenderTarget(Te),$e.updateRenderTargetMipmap(Te);let it=!1;for(let at=0,ct=ue.length;at<ct;at++){const tt=ue[at],ot=tt.object,kt=tt.geometry,Rt=tt.material,Dt=tt.group;if(Rt.side===Mi&&ot.layers.test(ce.layers)){const qt=Rt.side;Rt.side=Qn,Rt.needsUpdate=!0,dr(ot,Se,ce,kt,Rt,Dt),Rt.side=qt,Rt.needsUpdate=!0,it=!0}}it===!0&&($e.updateMultisampleRenderTarget(Te),$e.updateRenderTargetMipmap(Te)),D.setRenderTarget(Ye),D.setClearColor(W,ie),D.toneMapping=et}function Kr(U,ue,Se){const ce=ue.isScene===!0?ue.overrideMaterial:null;for(let ye=0,Ye=U.length;ye<Ye;ye++){const et=U[ye],it=et.object,at=et.geometry,ct=ce===null?et.material:ce,tt=et.group;it.layers.test(Se.layers)&&dr(it,ue,Se,at,ct,tt)}}function dr(U,ue,Se,ce,ye,Ye){U.onBeforeRender(D,ue,Se,ce,ye,Ye),U.modelViewMatrix.multiplyMatrices(Se.matrixWorldInverse,U.matrixWorld),U.normalMatrix.getNormalMatrix(U.modelViewMatrix),ye.onBeforeRender(D,ue,Se,ce,U,Ye),ye.transparent===!0&&ye.side===Mi&&ye.forceSinglePass===!1?(ye.side=Qn,ye.needsUpdate=!0,D.renderBufferDirect(Se,ue,ce,ye,U,Ye),ye.side=Qi,ye.needsUpdate=!0,D.renderBufferDirect(Se,ue,ce,ye,U,Ye),ye.side=Mi):D.renderBufferDirect(Se,ue,ce,ye,U,Ye),U.onAfterRender(D,ue,Se,ce,ye,Ye)}function Ji(U,ue,Se){ue.isScene!==!0&&(ue=He);const ce=Be.get(U),ye=S.state.lights,Ye=S.state.shadowsArray,et=ye.state.version,it=de.getParameters(U,ye.state,Ye,ue,Se),at=de.getProgramCacheKey(it);let ct=ce.programs;ce.environment=U.isMeshStandardMaterial?ue.environment:null,ce.fog=ue.fog,ce.envMap=(U.isMeshStandardMaterial?Pt:ht).get(U.envMap||ce.environment),ct===void 0&&(U.addEventListener("dispose",Ie),ct=new Map,ce.programs=ct);let tt=ct.get(at);if(tt!==void 0){if(ce.currentProgram===tt&&ce.lightsStateVersion===et)return pr(U,it),tt}else it.uniforms=de.getUniforms(U),U.onBuild(Se,it,D),U.onBeforeCompile(it,D),tt=de.acquireProgram(it,at),ct.set(at,tt),ce.uniforms=it.uniforms;const ot=ce.uniforms;(!U.isShaderMaterial&&!U.isRawShaderMaterial||U.clipping===!0)&&(ot.clippingPlanes=qe.uniform),pr(U,it),ce.needsLights=mr(U),ce.lightsStateVersion=et,ce.needsLights&&(ot.ambientLightColor.value=ye.state.ambient,ot.lightProbe.value=ye.state.probe,ot.directionalLights.value=ye.state.directional,ot.directionalLightShadows.value=ye.state.directionalShadow,ot.spotLights.value=ye.state.spot,ot.spotLightShadows.value=ye.state.spotShadow,ot.rectAreaLights.value=ye.state.rectArea,ot.ltc_1.value=ye.state.rectAreaLTC1,ot.ltc_2.value=ye.state.rectAreaLTC2,ot.pointLights.value=ye.state.point,ot.pointLightShadows.value=ye.state.pointShadow,ot.hemisphereLights.value=ye.state.hemi,ot.directionalShadowMap.value=ye.state.directionalShadowMap,ot.directionalShadowMatrix.value=ye.state.directionalShadowMatrix,ot.spotShadowMap.value=ye.state.spotShadowMap,ot.spotLightMatrix.value=ye.state.spotLightMatrix,ot.spotLightMap.value=ye.state.spotLightMap,ot.pointShadowMap.value=ye.state.pointShadowMap,ot.pointShadowMatrix.value=ye.state.pointShadowMatrix);const kt=tt.getUniforms(),Rt=Cc.seqWithValue(kt.seq,ot);return ce.currentProgram=tt,ce.uniformsList=Rt,tt}function pr(U,ue){const Se=Be.get(U);Se.outputColorSpace=ue.outputColorSpace,Se.instancing=ue.instancing,Se.instancingColor=ue.instancingColor,Se.skinning=ue.skinning,Se.morphTargets=ue.morphTargets,Se.morphNormals=ue.morphNormals,Se.morphColors=ue.morphColors,Se.morphTargetsCount=ue.morphTargetsCount,Se.numClippingPlanes=ue.numClippingPlanes,Se.numIntersection=ue.numClipIntersection,Se.vertexAlphas=ue.vertexAlphas,Se.vertexTangents=ue.vertexTangents,Se.toneMapping=ue.toneMapping}function $i(U,ue,Se,ce,ye){ue.isScene!==!0&&(ue=He),$e.resetTextureUnits();const Ye=ue.fog,et=ce.isMeshStandardMaterial?ue.environment:null,it=C===null?D.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:Ki,at=(ce.isMeshStandardMaterial?Pt:ht).get(ce.envMap||et),ct=ce.vertexColors===!0&&!!Se.attributes.color&&Se.attributes.color.itemSize===4,tt=!!Se.attributes.tangent&&(!!ce.normalMap||ce.anisotropy>0),ot=!!Se.morphAttributes.position,kt=!!Se.morphAttributes.normal,Rt=!!Se.morphAttributes.color;let Dt=cr;ce.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(Dt=D.toneMapping);const qt=Se.morphAttributes.position||Se.morphAttributes.normal||Se.morphAttributes.color,Bt=qt!==void 0?qt.length:0,pt=Be.get(ce),xo=S.state.lights;if(L===!0&&(K===!0||U!==R)){const un=U===R&&ce.id===J;qe.setState(ce,U,un)}let tn=!1;ce.version===pt.__version?(pt.needsLights&&pt.lightsStateVersion!==xo.state.version||pt.outputColorSpace!==it||ye.isInstancedMesh&&pt.instancing===!1||!ye.isInstancedMesh&&pt.instancing===!0||ye.isSkinnedMesh&&pt.skinning===!1||!ye.isSkinnedMesh&&pt.skinning===!0||ye.isInstancedMesh&&pt.instancingColor===!0&&ye.instanceColor===null||ye.isInstancedMesh&&pt.instancingColor===!1&&ye.instanceColor!==null||pt.envMap!==at||ce.fog===!0&&pt.fog!==Ye||pt.numClippingPlanes!==void 0&&(pt.numClippingPlanes!==qe.numPlanes||pt.numIntersection!==qe.numIntersection)||pt.vertexAlphas!==ct||pt.vertexTangents!==tt||pt.morphTargets!==ot||pt.morphNormals!==kt||pt.morphColors!==Rt||pt.toneMapping!==Dt||_e.isWebGL2===!0&&pt.morphTargetsCount!==Bt)&&(tn=!0):(tn=!0,pt.__version=ce.version);let Pi=pt.currentProgram;tn===!0&&(Pi=Ji(ce,ue,ye));let Da=!1,zi=!1,La=!1;const Jt=Pi.getUniforms(),kn=pt.uniforms;if(De.useProgram(Pi.program)&&(Da=!0,zi=!0,La=!0),ce.id!==J&&(J=ce.id,zi=!0),Da||R!==U){Jt.setValue(j,"projectionMatrix",U.projectionMatrix),Jt.setValue(j,"viewMatrix",U.matrixWorldInverse);const un=Jt.map.cameraPosition;un!==void 0&&un.setValue(j,be.setFromMatrixPosition(U.matrixWorld)),_e.logarithmicDepthBuffer&&Jt.setValue(j,"logDepthBufFC",2/(Math.log(U.far+1)/Math.LN2)),(ce.isMeshPhongMaterial||ce.isMeshToonMaterial||ce.isMeshLambertMaterial||ce.isMeshBasicMaterial||ce.isMeshStandardMaterial||ce.isShaderMaterial)&&Jt.setValue(j,"isOrthographic",U.isOrthographicCamera===!0),R!==U&&(R=U,zi=!0,La=!0)}if(ye.isSkinnedMesh){Jt.setOptional(j,ye,"bindMatrix"),Jt.setOptional(j,ye,"bindMatrixInverse");const un=ye.skeleton;un&&(_e.floatVertexTextures?(un.boneTexture===null&&un.computeBoneTexture(),Jt.setValue(j,"boneTexture",un.boneTexture,$e),Jt.setValue(j,"boneTextureSize",un.boneTextureSize)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}const ea=Se.morphAttributes;if((ea.position!==void 0||ea.normal!==void 0||ea.color!==void 0&&_e.isWebGL2===!0)&&F.update(ye,Se,Pi),(zi||pt.receiveShadow!==ye.receiveShadow)&&(pt.receiveShadow=ye.receiveShadow,Jt.setValue(j,"receiveShadow",ye.receiveShadow)),ce.isMeshGouraudMaterial&&ce.envMap!==null&&(kn.envMap.value=at,kn.flipEnvMap.value=at.isCubeTexture&&at.isRenderTargetTexture===!1?-1:1),zi&&(Jt.setValue(j,"toneMappingExposure",D.toneMappingExposure),pt.needsLights&&Jr(kn,La),Ye&&ce.fog===!0&&Ne.refreshFogUniforms(kn,Ye),Ne.refreshMaterialUniforms(kn,ce,Y,X,Te),Cc.upload(j,pt.uniformsList,kn,$e)),ce.isShaderMaterial&&ce.uniformsNeedUpdate===!0&&(Cc.upload(j,pt.uniformsList,kn,$e),ce.uniformsNeedUpdate=!1),ce.isSpriteMaterial&&Jt.setValue(j,"center",ye.center),Jt.setValue(j,"modelViewMatrix",ye.modelViewMatrix),Jt.setValue(j,"normalMatrix",ye.normalMatrix),Jt.setValue(j,"modelMatrix",ye.matrixWorld),ce.isShaderMaterial||ce.isRawShaderMaterial){const un=ce.uniformsGroups;for(let nn=0,Ul=un.length;nn<Ul;nn++)if(_e.isWebGL2){const So=un[nn];rt.update(So,Pi),rt.bind(So,Pi)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Pi}function Jr(U,ue){U.ambientLightColor.needsUpdate=ue,U.lightProbe.needsUpdate=ue,U.directionalLights.needsUpdate=ue,U.directionalLightShadows.needsUpdate=ue,U.pointLights.needsUpdate=ue,U.pointLightShadows.needsUpdate=ue,U.spotLights.needsUpdate=ue,U.spotLightShadows.needsUpdate=ue,U.rectAreaLights.needsUpdate=ue,U.hemisphereLights.needsUpdate=ue}function mr(U){return U.isMeshLambertMaterial||U.isMeshToonMaterial||U.isMeshPhongMaterial||U.isMeshStandardMaterial||U.isShadowMaterial||U.isShaderMaterial&&U.lights===!0}this.getActiveCubeFace=function(){return B},this.getActiveMipmapLevel=function(){return H},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(U,ue,Se){Be.get(U.texture).__webglTexture=ue,Be.get(U.depthTexture).__webglTexture=Se;const ce=Be.get(U);ce.__hasExternalTextures=!0,ce.__hasExternalTextures&&(ce.__autoAllocateDepthBuffer=Se===void 0,ce.__autoAllocateDepthBuffer||Ue.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),ce.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(U,ue){const Se=Be.get(U);Se.__webglFramebuffer=ue,Se.__useDefaultFramebuffer=ue===void 0},this.setRenderTarget=function(U,ue=0,Se=0){C=U,B=ue,H=Se;let ce=!0,ye=null,Ye=!1,et=!1;if(U){const at=Be.get(U);at.__useDefaultFramebuffer!==void 0?(De.bindFramebuffer(j.FRAMEBUFFER,null),ce=!1):at.__webglFramebuffer===void 0?$e.setupRenderTarget(U):at.__hasExternalTextures&&$e.rebindTextures(U,Be.get(U.texture).__webglTexture,Be.get(U.depthTexture).__webglTexture);const ct=U.texture;(ct.isData3DTexture||ct.isDataArrayTexture||ct.isCompressedArrayTexture)&&(et=!0);const tt=Be.get(U).__webglFramebuffer;U.isWebGLCubeRenderTarget?(Array.isArray(tt[ue])?ye=tt[ue][Se]:ye=tt[ue],Ye=!0):_e.isWebGL2&&U.samples>0&&$e.useMultisampledRTT(U)===!1?ye=Be.get(U).__webglMultisampledFramebuffer:Array.isArray(tt)?ye=tt[Se]:ye=tt,N.copy(U.viewport),he.copy(U.scissor),oe=U.scissorTest}else N.copy(fe).multiplyScalar(Y).floor(),he.copy(re).multiplyScalar(Y).floor(),oe=se;if(De.bindFramebuffer(j.FRAMEBUFFER,ye)&&_e.drawBuffers&&ce&&De.drawBuffers(U,ye),De.viewport(N),De.scissor(he),De.setScissorTest(oe),Ye){const at=Be.get(U.texture);j.framebufferTexture2D(j.FRAMEBUFFER,j.COLOR_ATTACHMENT0,j.TEXTURE_CUBE_MAP_POSITIVE_X+ue,at.__webglTexture,Se)}else if(et){const at=Be.get(U.texture),ct=ue||0;j.framebufferTextureLayer(j.FRAMEBUFFER,j.COLOR_ATTACHMENT0,at.__webglTexture,Se||0,ct)}J=-1},this.readRenderTargetPixels=function(U,ue,Se,ce,ye,Ye,et){if(!(U&&U.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let it=Be.get(U).__webglFramebuffer;if(U.isWebGLCubeRenderTarget&&et!==void 0&&(it=it[et]),it){De.bindFramebuffer(j.FRAMEBUFFER,it);try{const at=U.texture,ct=at.format,tt=at.type;if(ct!==Ni&&Fe.convert(ct)!==j.getParameter(j.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const ot=tt===mo&&(Ue.has("EXT_color_buffer_half_float")||_e.isWebGL2&&Ue.has("EXT_color_buffer_float"));if(tt!==fr&&Fe.convert(tt)!==j.getParameter(j.IMPLEMENTATION_COLOR_READ_TYPE)&&!(tt===Ea&&(_e.isWebGL2||Ue.has("OES_texture_float")||Ue.has("WEBGL_color_buffer_float")))&&!ot){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}ue>=0&&ue<=U.width-ce&&Se>=0&&Se<=U.height-ye&&j.readPixels(ue,Se,ce,ye,Fe.convert(ct),Fe.convert(tt),Ye)}finally{const at=C!==null?Be.get(C).__webglFramebuffer:null;De.bindFramebuffer(j.FRAMEBUFFER,at)}}},this.copyFramebufferToTexture=function(U,ue,Se=0){const ce=Math.pow(2,-Se),ye=Math.floor(ue.image.width*ce),Ye=Math.floor(ue.image.height*ce);$e.setTexture2D(ue,0),j.copyTexSubImage2D(j.TEXTURE_2D,Se,0,0,U.x,U.y,ye,Ye),De.unbindTexture()},this.copyTextureToTexture=function(U,ue,Se,ce=0){const ye=ue.image.width,Ye=ue.image.height,et=Fe.convert(Se.format),it=Fe.convert(Se.type);$e.setTexture2D(Se,0),j.pixelStorei(j.UNPACK_FLIP_Y_WEBGL,Se.flipY),j.pixelStorei(j.UNPACK_PREMULTIPLY_ALPHA_WEBGL,Se.premultiplyAlpha),j.pixelStorei(j.UNPACK_ALIGNMENT,Se.unpackAlignment),ue.isDataTexture?j.texSubImage2D(j.TEXTURE_2D,ce,U.x,U.y,ye,Ye,et,it,ue.image.data):ue.isCompressedTexture?j.compressedTexSubImage2D(j.TEXTURE_2D,ce,U.x,U.y,ue.mipmaps[0].width,ue.mipmaps[0].height,et,ue.mipmaps[0].data):j.texSubImage2D(j.TEXTURE_2D,ce,U.x,U.y,et,it,ue.image),ce===0&&Se.generateMipmaps&&j.generateMipmap(j.TEXTURE_2D),De.unbindTexture()},this.copyTextureToTexture3D=function(U,ue,Se,ce,ye=0){if(D.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const Ye=U.max.x-U.min.x+1,et=U.max.y-U.min.y+1,it=U.max.z-U.min.z+1,at=Fe.convert(ce.format),ct=Fe.convert(ce.type);let tt;if(ce.isData3DTexture)$e.setTexture3D(ce,0),tt=j.TEXTURE_3D;else if(ce.isDataArrayTexture)$e.setTexture2DArray(ce,0),tt=j.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}j.pixelStorei(j.UNPACK_FLIP_Y_WEBGL,ce.flipY),j.pixelStorei(j.UNPACK_PREMULTIPLY_ALPHA_WEBGL,ce.premultiplyAlpha),j.pixelStorei(j.UNPACK_ALIGNMENT,ce.unpackAlignment);const ot=j.getParameter(j.UNPACK_ROW_LENGTH),kt=j.getParameter(j.UNPACK_IMAGE_HEIGHT),Rt=j.getParameter(j.UNPACK_SKIP_PIXELS),Dt=j.getParameter(j.UNPACK_SKIP_ROWS),qt=j.getParameter(j.UNPACK_SKIP_IMAGES),Bt=Se.isCompressedTexture?Se.mipmaps[0]:Se.image;j.pixelStorei(j.UNPACK_ROW_LENGTH,Bt.width),j.pixelStorei(j.UNPACK_IMAGE_HEIGHT,Bt.height),j.pixelStorei(j.UNPACK_SKIP_PIXELS,U.min.x),j.pixelStorei(j.UNPACK_SKIP_ROWS,U.min.y),j.pixelStorei(j.UNPACK_SKIP_IMAGES,U.min.z),Se.isDataTexture||Se.isData3DTexture?j.texSubImage3D(tt,ye,ue.x,ue.y,ue.z,Ye,et,it,at,ct,Bt.data):Se.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),j.compressedTexSubImage3D(tt,ye,ue.x,ue.y,ue.z,Ye,et,it,at,Bt.data)):j.texSubImage3D(tt,ye,ue.x,ue.y,ue.z,Ye,et,it,at,ct,Bt),j.pixelStorei(j.UNPACK_ROW_LENGTH,ot),j.pixelStorei(j.UNPACK_IMAGE_HEIGHT,kt),j.pixelStorei(j.UNPACK_SKIP_PIXELS,Rt),j.pixelStorei(j.UNPACK_SKIP_ROWS,Dt),j.pixelStorei(j.UNPACK_SKIP_IMAGES,qt),ye===0&&ce.generateMipmaps&&j.generateMipmap(tt),De.unbindTexture()},this.initTexture=function(U){U.isCubeTexture?$e.setTextureCube(U,0):U.isData3DTexture?$e.setTexture3D(U,0):U.isDataArrayTexture||U.isCompressedArrayTexture?$e.setTexture2DArray(U,0):$e.setTexture2D(U,0),De.unbindTexture()},this.resetState=function(){B=0,H=0,C=null,De.reset(),Ve.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ba}get physicallyCorrectLights(){return console.warn("THREE.WebGLRenderer: The property .physicallyCorrectLights has been removed. Set renderer.useLegacyLights instead."),!this.useLegacyLights}set physicallyCorrectLights(t){console.warn("THREE.WebGLRenderer: The property .physicallyCorrectLights has been removed. Set renderer.useLegacyLights instead."),this.useLegacyLights=!t}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Zt?qr:Cx}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===qr?Zt:Ki}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}}class ZR extends Jx{}ZR.prototype.isWebGL1Renderer=!0;class QR extends Pn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,i){return super.copy(t,i),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const i=super.toJSON(t);return this.fog!==null&&(i.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(i.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(i.object.backgroundIntensity=this.backgroundIntensity),i}}class KR{constructor(t,i){this.isInterleavedBuffer=!0,this.array=t,this.stride=i,this.count=t!==void 0?t.length/i:0,this.usage=dp,this.updateRange={offset:0,count:-1},this.version=0,this.uuid=hr()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,i,r){t*=this.stride,r*=i.stride;for(let l=0,c=this.stride;l<c;l++)this.array[t+l]=i.array[r+l];return this}set(t,i=0){return this.array.set(t,i),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=hr()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);const i=new this.array.constructor(t.arrayBuffers[this.array.buffer._uuid]),r=new this.constructor(i,this.stride);return r.setUsage(this.usage),r}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){return t.arrayBuffers===void 0&&(t.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=hr()),t.arrayBuffers[this.array.buffer._uuid]===void 0&&(t.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}}const Gn=new te;class Ic{constructor(t,i,r,l=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=i,this.offset=r,this.normalized=l}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let i=0,r=this.data.count;i<r;i++)Gn.fromBufferAttribute(this,i),Gn.applyMatrix4(t),this.setXYZ(i,Gn.x,Gn.y,Gn.z);return this}applyNormalMatrix(t){for(let i=0,r=this.count;i<r;i++)Gn.fromBufferAttribute(this,i),Gn.applyNormalMatrix(t),this.setXYZ(i,Gn.x,Gn.y,Gn.z);return this}transformDirection(t){for(let i=0,r=this.count;i<r;i++)Gn.fromBufferAttribute(this,i),Gn.transformDirection(t),this.setXYZ(i,Gn.x,Gn.y,Gn.z);return this}setX(t,i){return this.normalized&&(i=Ht(i,this.array)),this.data.array[t*this.data.stride+this.offset]=i,this}setY(t,i){return this.normalized&&(i=Ht(i,this.array)),this.data.array[t*this.data.stride+this.offset+1]=i,this}setZ(t,i){return this.normalized&&(i=Ht(i,this.array)),this.data.array[t*this.data.stride+this.offset+2]=i,this}setW(t,i){return this.normalized&&(i=Ht(i,this.array)),this.data.array[t*this.data.stride+this.offset+3]=i,this}getX(t){let i=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(i=Ma(i,this.array)),i}getY(t){let i=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(i=Ma(i,this.array)),i}getZ(t){let i=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(i=Ma(i,this.array)),i}getW(t){let i=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(i=Ma(i,this.array)),i}setXY(t,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(i=Ht(i,this.array),r=Ht(r,this.array)),this.data.array[t+0]=i,this.data.array[t+1]=r,this}setXYZ(t,i,r,l){return t=t*this.data.stride+this.offset,this.normalized&&(i=Ht(i,this.array),r=Ht(r,this.array),l=Ht(l,this.array)),this.data.array[t+0]=i,this.data.array[t+1]=r,this.data.array[t+2]=l,this}setXYZW(t,i,r,l,c){return t=t*this.data.stride+this.offset,this.normalized&&(i=Ht(i,this.array),r=Ht(r,this.array),l=Ht(l,this.array),c=Ht(c,this.array)),this.data.array[t+0]=i,this.data.array[t+1]=r,this.data.array[t+2]=l,this.data.array[t+3]=c,this}clone(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");const i=[];for(let r=0;r<this.count;r++){const l=r*this.data.stride+this.offset;for(let c=0;c<this.itemSize;c++)i.push(this.data.array[l+c])}return new Oi(new this.array.constructor(i),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new Ic(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");const i=[];for(let r=0;r<this.count;r++){const l=r*this.data.stride+this.offset;for(let c=0;c<this.itemSize;c++)i.push(this.data.array[l+c])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:i,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}}class $x extends _o{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Tt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}}let io;const gl=new te,ao=new te,ro=new te,so=new Qe,vl=new Qe,eS=new ln,xc=new te,_l=new te,Sc=new te,my=new Qe,ep=new Qe,gy=new Qe;class JR extends Pn{constructor(t){if(super(),this.isSprite=!0,this.type="Sprite",io===void 0){io=new Ca;const i=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),r=new KR(i,5);io.setIndex([0,1,2,0,2,3]),io.setAttribute("position",new Ic(r,3,0,!1)),io.setAttribute("uv",new Ic(r,2,3,!1))}this.geometry=io,this.material=t!==void 0?t:new $x,this.center=new Qe(.5,.5)}raycast(t,i){t.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),ao.setFromMatrixScale(this.matrixWorld),eS.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),ro.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&ao.multiplyScalar(-ro.z);const r=this.material.rotation;let l,c;r!==0&&(c=Math.cos(r),l=Math.sin(r));const d=this.center;Mc(xc.set(-.5,-.5,0),ro,d,ao,l,c),Mc(_l.set(.5,-.5,0),ro,d,ao,l,c),Mc(Sc.set(.5,.5,0),ro,d,ao,l,c),my.set(0,0),ep.set(1,0),gy.set(1,1);let h=t.ray.intersectTriangle(xc,_l,Sc,!1,gl);if(h===null&&(Mc(_l.set(-.5,.5,0),ro,d,ao,l,c),ep.set(0,1),h=t.ray.intersectTriangle(xc,Sc,_l,!1,gl),h===null))return;const p=t.ray.origin.distanceTo(gl);p<t.near||p>t.far||i.push({distance:p,point:gl.clone(),uv:Si.getInterpolation(gl,xc,_l,Sc,my,ep,gy,new Qe),face:null,object:this})}copy(t,i){return super.copy(t,i),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this}}function Mc(o,t,i,r,l,c){so.subVectors(o,i).addScalar(.5).multiply(r),l!==void 0?(vl.x=c*so.x-l*so.y,vl.y=l*so.x+c*so.y):vl.copy(so),o.copy(t),o.x+=vl.x,o.y+=vl.y,o.applyMatrix4(eS)}class Dc extends On{constructor(t,i,r,l,c,d,h,p,v){super(t,i,r,l,c,d,h,p,v),this.isCanvasTexture=!0,this.needsUpdate=!0}}class Rl extends _o{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Tt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Tt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Dx,this.normalScale=new Qe(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class tS extends Pn{constructor(t,i=1){super(),this.isLight=!0,this.type="Light",this.color=new Tt(t),this.intensity=i}dispose(){}copy(t,i){return super.copy(t,i),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const i=super.toJSON(t);return i.object.color=this.color.getHex(),i.object.intensity=this.intensity,this.groundColor!==void 0&&(i.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(i.object.distance=this.distance),this.angle!==void 0&&(i.object.angle=this.angle),this.decay!==void 0&&(i.object.decay=this.decay),this.penumbra!==void 0&&(i.object.penumbra=this.penumbra),this.shadow!==void 0&&(i.object.shadow=this.shadow.toJSON()),i}}const tp=new ln,vy=new te,_y=new te;class $R{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Qe(512,512),this.map=null,this.mapPass=null,this.matrix=new ln,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new wp,this._frameExtents=new Qe(1,1),this._viewportCount=1,this._viewports=[new Qt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const i=this.camera,r=this.matrix;vy.setFromMatrixPosition(t.matrixWorld),i.position.copy(vy),_y.setFromMatrixPosition(t.target.matrixWorld),i.lookAt(_y),i.updateMatrixWorld(),tp.multiplyMatrices(i.projectionMatrix,i.matrixWorldInverse),this._frustum.setFromProjectionMatrix(tp),r.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),r.multiply(tp)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}const yy=new ln,yl=new te,np=new te;class eC extends $R{constructor(){super(new oi(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new Qe(4,2),this._viewportCount=6,this._viewports=[new Qt(2,1,1,1),new Qt(0,1,1,1),new Qt(3,1,1,1),new Qt(1,1,1,1),new Qt(3,0,1,1),new Qt(1,0,1,1)],this._cubeDirections=[new te(1,0,0),new te(-1,0,0),new te(0,0,1),new te(0,0,-1),new te(0,1,0),new te(0,-1,0)],this._cubeUps=[new te(0,1,0),new te(0,1,0),new te(0,1,0),new te(0,1,0),new te(0,0,1),new te(0,0,-1)]}updateMatrices(t,i=0){const r=this.camera,l=this.matrix,c=t.distance||r.far;c!==r.far&&(r.far=c,r.updateProjectionMatrix()),yl.setFromMatrixPosition(t.matrixWorld),r.position.copy(yl),np.copy(r.position),np.add(this._cubeDirections[i]),r.up.copy(this._cubeUps[i]),r.lookAt(np),r.updateMatrixWorld(),l.makeTranslation(-yl.x,-yl.y,-yl.z),yy.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),this._frustum.setFromProjectionMatrix(yy)}}class tC extends tS{constructor(t,i,r=0,l=2){super(t,i),this.isPointLight=!0,this.type="PointLight",this.distance=r,this.decay=l,this.shadow=new eC}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(t,i){return super.copy(t,i),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}}class nC extends tS{constructor(t,i){super(t,i),this.isAmbientLight=!0,this.type="AmbientLight"}}class nS{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=xy(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){const i=xy();t=(i-this.oldTime)/1e3,this.oldTime=i,this.elapsedTime+=t}return t}}function xy(){return(typeof performance>"u"?Date:performance).now()}class Sy{constructor(t=1,i=0,r=0){return this.radius=t,this.phi=i,this.theta=r,this}set(t,i,r){return this.radius=t,this.phi=i,this.theta=r,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,i,r){return this.radius=Math.sqrt(t*t+i*i+r*r),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,r),this.phi=Math.acos(jn(i/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:bp}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=bp);function Dp(o,t,i,r,l,c,d,h){const p=(C,J,R,N)=>[new Qe(C/d,1-N/h),new Qe(R/d,1-N/h),new Qe(R/d,1-J/h),new Qe(C/d,1-J/h)],v=p(t+c,i,t+r+c,i+c),g=p(t+r+c,i,t+r*2+c,i+c),m=p(t,i+c,t+c,i+c+l),_=p(t+c,i+c,t+r+c,i+c+l),M=p(t+r+c,i+c,t+r+c*2,i+l+c),b=p(t+r+c*2,i+c,t+r*2+c*2,i+l+c),A=o.attributes.uv,S=[M[3],M[2],M[0],M[1]],x=[m[3],m[2],m[0],m[1]],z=[v[3],v[2],v[0],v[1]],D=[g[0],g[1],g[3],g[2]],O=[_[3],_[2],_[0],_[1]],B=[b[3],b[2],b[0],b[1]],H=[];for(const C of[S,x,z,D,O,B])for(const J of C)H.push(J.x,J.y);A.set(new Float32Array(H)),A.needsUpdate=!0}function _i(o,t,i,r,l,c){Dp(o,t,i,r,l,c,64,64)}function _p(o,t,i,r,l,c){Dp(o,t,i,r,l,c,64,32)}class Vr extends Cn{constructor(t,i){super(),Object.defineProperty(this,"innerLayer",{enumerable:!0,configurable:!0,writable:!0,value:t}),Object.defineProperty(this,"outerLayer",{enumerable:!0,configurable:!0,writable:!0,value:i}),t.name="inner",i.name="outer"}}class iC extends Cn{constructor(){super(),Object.defineProperty(this,"head",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"body",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"rightArm",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"leftArm",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"rightLeg",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"leftLeg",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"modelListeners",{enumerable:!0,configurable:!0,writable:!0,value:[]}),Object.defineProperty(this,"slim",{enumerable:!0,configurable:!0,writable:!0,value:!1}),Object.defineProperty(this,"_map",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"layer1Material",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"layer1MaterialBiased",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"layer2Material",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"layer2MaterialBiased",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.layer1Material=new Rl({side:Qi}),this.layer2Material=new Rl({side:Mi,transparent:!0,alphaTest:1e-5}),this.layer1MaterialBiased=this.layer1Material.clone(),this.layer1MaterialBiased.polygonOffset=!0,this.layer1MaterialBiased.polygonOffsetFactor=1,this.layer1MaterialBiased.polygonOffsetUnits=1,this.layer2MaterialBiased=this.layer2Material.clone(),this.layer2MaterialBiased.polygonOffset=!0,this.layer2MaterialBiased.polygonOffsetFactor=1,this.layer2MaterialBiased.polygonOffsetUnits=1;const t=new on(8,8,8);_i(t,0,0,8,8,8);const i=new jt(t,this.layer1Material),r=new on(9,9,9);_i(r,32,0,8,8,8);const l=new jt(r,this.layer2Material);this.head=new Vr(i,l),this.head.name="head",this.head.add(i,l),i.position.y=4,l.position.y=4,this.add(this.head);const c=new on(8,12,4);_i(c,16,16,8,12,4);const d=new jt(c,this.layer1Material),h=new on(8.5,12.5,4.5);_i(h,16,32,8,12,4);const p=new jt(h,this.layer2Material);this.body=new Vr(d,p),this.body.name="body",this.body.add(d,p),this.body.position.y=-6,this.add(this.body);const v=new on,g=new jt(v,this.layer1MaterialBiased);this.modelListeners.push(()=>{g.scale.x=this.slim?3:4,g.scale.y=12,g.scale.z=4,_i(v,40,16,this.slim?3:4,12,4)});const m=new on,_=new jt(m,this.layer2MaterialBiased);this.modelListeners.push(()=>{_.scale.x=this.slim?3.5:4.5,_.scale.y=12.5,_.scale.z=4.5,_i(m,40,32,this.slim?3:4,12,4)});const M=new Cn;M.add(g,_),this.modelListeners.push(()=>{M.position.x=this.slim?-.5:-1}),M.position.y=-4,this.rightArm=new Vr(g,_),this.rightArm.name="rightArm",this.rightArm.add(M),this.rightArm.position.x=-5,this.rightArm.position.y=-2,this.add(this.rightArm);const b=new on,A=new jt(b,this.layer1MaterialBiased);this.modelListeners.push(()=>{A.scale.x=this.slim?3:4,A.scale.y=12,A.scale.z=4,_i(b,32,48,this.slim?3:4,12,4)});const S=new on,x=new jt(S,this.layer2MaterialBiased);this.modelListeners.push(()=>{x.scale.x=this.slim?3.5:4.5,x.scale.y=12.5,x.scale.z=4.5,_i(S,48,48,this.slim?3:4,12,4)});const z=new Cn;z.add(A,x),this.modelListeners.push(()=>{z.position.x=this.slim?.5:1}),z.position.y=-4,this.leftArm=new Vr(A,x),this.leftArm.name="leftArm",this.leftArm.add(z),this.leftArm.position.x=5,this.leftArm.position.y=-2,this.add(this.leftArm);const D=new on(4,12,4);_i(D,0,16,4,12,4);const O=new jt(D,this.layer1MaterialBiased),B=new on(4.5,12.5,4.5);_i(B,0,32,4,12,4);const H=new jt(B,this.layer2MaterialBiased),C=new Cn;C.add(O,H),C.position.y=-6,this.rightLeg=new Vr(O,H),this.rightLeg.name="rightLeg",this.rightLeg.add(C),this.rightLeg.position.x=-1.9,this.rightLeg.position.y=-12,this.rightLeg.position.z=-.1,this.add(this.rightLeg);const J=new on(4,12,4);_i(J,16,48,4,12,4);const R=new jt(J,this.layer1MaterialBiased),N=new on(4.5,12.5,4.5);_i(N,0,48,4,12,4);const he=new jt(N,this.layer2MaterialBiased),oe=new Cn;oe.add(R,he),oe.position.y=-6,this.leftLeg=new Vr(R,he),this.leftLeg.name="leftLeg",this.leftLeg.add(oe),this.leftLeg.position.x=1.9,this.leftLeg.position.y=-12,this.leftLeg.position.z=-.1,this.add(this.leftLeg),this.modelType="default"}get map(){return this._map}set map(t){this._map=t,this.layer1Material.map=t,this.layer1Material.needsUpdate=!0,this.layer1MaterialBiased.map=t,this.layer1MaterialBiased.needsUpdate=!0,this.layer2Material.map=t,this.layer2Material.needsUpdate=!0,this.layer2MaterialBiased.map=t,this.layer2MaterialBiased.needsUpdate=!0}get modelType(){return this.slim?"slim":"default"}set modelType(t){this.slim=t==="slim",this.modelListeners.forEach(i=>i())}getBodyParts(){return this.children.filter(t=>t instanceof Vr)}setInnerLayerVisible(t){this.getBodyParts().forEach(i=>i.innerLayer.visible=t)}setOuterLayerVisible(t){this.getBodyParts().forEach(i=>i.outerLayer.visible=t)}resetJoints(){this.head.rotation.set(0,0,0),this.leftArm.rotation.set(0,0,0),this.rightArm.rotation.set(0,0,0),this.leftLeg.rotation.set(0,0,0),this.rightLeg.rotation.set(0,0,0),this.body.rotation.set(0,0,0),this.head.position.y=0,this.body.position.y=-6,this.body.position.z=0,this.rightArm.position.x=-5,this.rightArm.position.y=-2,this.rightArm.position.z=0,this.leftArm.position.x=5,this.leftArm.position.y=-2,this.leftArm.position.z=0,this.rightLeg.position.x=-1.9,this.rightLeg.position.y=-12,this.rightLeg.position.z=-.1,this.leftLeg.position.x=1.9,this.leftLeg.position.y=-12,this.leftLeg.position.z=-.1}}class aC extends Cn{constructor(){super(),Object.defineProperty(this,"cape",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"material",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.material=new Rl({side:Mi,transparent:!0,alphaTest:1e-5});const t=new on(10,16,1);_p(t,0,0,10,16,1),this.cape=new jt(t,this.material),this.cape.position.y=-8,this.cape.position.z=.5,this.add(this.cape)}get map(){return this.material.map}set map(t){this.material.map=t,this.material.needsUpdate=!0}}class rC extends Cn{constructor(){super(),Object.defineProperty(this,"leftWing",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"rightWing",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"material",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.material=new Rl({side:Mi,transparent:!0,alphaTest:1e-5});const t=new on(12,22,4);_p(t,22,0,10,20,2);const i=new jt(t,this.material);i.position.x=-5,i.position.y=-10,i.position.z=-1,this.leftWing=new Cn,this.leftWing.add(i),this.add(this.leftWing);const r=new on(12,22,4);_p(r,22,0,10,20,2);const l=new jt(r,this.material);l.scale.x=-1,l.position.x=5,l.position.y=-10,l.position.z=-1,this.rightWing=new Cn,this.rightWing.add(l),this.add(this.rightWing),this.leftWing.position.x=5,this.leftWing.rotation.x=.2617994,this.resetJoints()}resetJoints(){this.leftWing.rotation.y=.01,this.leftWing.rotation.z=.2617994,this.updateRightWing()}updateRightWing(){this.rightWing.position.x=-this.leftWing.position.x,this.rightWing.position.y=this.leftWing.position.y,this.rightWing.rotation.x=this.leftWing.rotation.x,this.rightWing.rotation.y=-this.leftWing.rotation.y,this.rightWing.rotation.z=-this.leftWing.rotation.z}get map(){return this.material.map}set map(t){this.material.map=t,this.material.needsUpdate=!0}}class sC extends Cn{constructor(){super(),Object.defineProperty(this,"rightEar",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"leftEar",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"material",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.material=new Rl({side:Qi});const t=new on(8,8,4/3);Dp(t,0,0,6,6,1,14,7),this.rightEar=new jt(t,this.material),this.rightEar.name="rightEar",this.rightEar.position.x=-6,this.add(this.rightEar),this.leftEar=new jt(t,this.material),this.leftEar.name="leftEar",this.leftEar.position.x=6,this.add(this.leftEar)}get map(){return this.material.map}set map(t){this.material.map=t,this.material.needsUpdate=!0}}const My=10.8*Math.PI/180;class oC extends Cn{constructor(){super(),Object.defineProperty(this,"skin",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"cape",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"elytra",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"ears",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.skin=new iC,this.skin.name="skin",this.skin.position.y=8,this.add(this.skin),this.cape=new aC,this.cape.name="cape",this.cape.position.y=8,this.cape.position.z=-2,this.cape.rotation.x=My,this.cape.rotation.y=Math.PI,this.add(this.cape),this.elytra=new rC,this.elytra.name="elytra",this.elytra.position.y=8,this.elytra.position.z=-2,this.elytra.visible=!1,this.add(this.elytra),this.ears=new sC,this.ears.name="ears",this.ears.position.y=10,this.ears.position.z=2/3,this.ears.visible=!1,this.skin.head.add(this.ears)}get backEquipment(){return this.cape.visible?"cape":this.elytra.visible?"elytra":null}set backEquipment(t){this.cape.visible=t==="cape",this.elytra.visible=t==="elytra"}resetJoints(){this.skin.resetJoints(),this.cape.rotation.x=My,this.cape.position.y=8,this.cape.position.z=-2,this.elytra.position.y=8,this.elytra.position.z=-2,this.elytra.rotation.x=0,this.elytra.resetJoints()}}function Ec(o){return o instanceof HTMLImageElement||o instanceof HTMLVideoElement||o instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&o instanceof ImageBitmap||typeof OffscreenCanvas<"u"&&o instanceof OffscreenCanvas}function yp(o,t,i,r,l){const c=o.getImageData(t,i,r,l);for(let d=0;d<r;d++)for(let h=0;h<l;h++){const p=(d+h*r)*4;if(c.data[p+3]!==255)return!0}return!1}function jc(o){return o/64}function Ey(o,t,i){if(i){if(yp(o,0,0,t,t))return}else if(yp(o,0,0,t,t/2))return;const r=jc(t),l=(c,d,h,p)=>o.clearRect(c*r,d*r,h*r,p*r);l(40,0,8,8),l(48,0,8,8),l(32,8,8,8),l(40,8,8,8),l(48,8,8,8),l(56,8,8,8),i&&(l(4,32,4,4),l(8,32,4,4),l(0,36,4,12),l(4,36,4,12),l(8,36,4,12),l(12,36,4,12),l(20,32,8,4),l(28,32,8,4),l(16,36,4,12),l(20,36,8,12),l(28,36,4,12),l(32,36,8,12),l(44,32,4,4),l(48,32,4,4),l(40,36,4,12),l(44,36,4,12),l(48,36,4,12),l(52,36,12,12),l(4,48,4,4),l(8,48,4,4),l(0,52,4,12),l(4,52,4,12),l(8,52,4,12),l(12,52,4,12),l(52,48,4,4),l(56,48,4,4),l(48,52,4,12),l(52,52,4,12),l(56,52,4,12),l(60,52,4,12))}function lC(o,t){o.save(),o.scale(-1,1);const i=jc(t),r=(l,c,d,h,p,v)=>o.drawImage(o.canvas,l*i,c*i,d*i,h*i,-p*i,v*i,-d*i,h*i);r(4,16,4,4,20,48),r(8,16,4,4,24,48),r(0,20,4,12,24,52),r(4,20,4,12,20,52),r(8,20,4,12,16,52),r(12,20,4,12,28,52),r(44,16,4,4,36,48),r(48,16,4,4,40,48),r(40,20,4,12,40,52),r(44,20,4,12,36,52),r(48,20,4,12,32,52),r(52,20,4,12,44,52),o.restore()}function uC(o,t){let i=!1;if(t.width!==t.height)if(t.width===2*t.height)i=!0;else throw new Error(`Bad skin size: ${t.width}x${t.height}`);const r=o.getContext("2d",{willReadFrequently:!0});if(i){const l=t.width;o.width=l,o.height=l,r.clearRect(0,0,l,l),r.drawImage(t,0,0,l,l/2),lC(r,l),Ey(r,o.width,!1)}else o.width=t.width,o.height=t.height,r.clearRect(0,0,t.width,t.height),r.drawImage(t,0,0,o.width,o.height),Ey(r,o.width,!0)}function cC(o){if(o.width===2*o.height)return o.width/64;if(o.width*17===o.height*22)return o.width/22;if(o.width*11===o.height*23)return o.width/46;throw new Error(`Bad cape size: ${o.width}x${o.height}`)}function fC(o,t){const i=cC(t);o.width=64*i,o.height=32*i;const r=o.getContext("2d",{willReadFrequently:!0});r.clearRect(0,0,o.width,o.height),r.drawImage(t,0,0,t.width,t.height)}function hC(o,t,i,r,l){const c=o.getImageData(t,i,r,l);for(let d=0;d<r;d++)for(let h=0;h<l;h++){const p=(d+h*r)*4;if(!(c.data[p+0]===0&&c.data[p+1]===0&&c.data[p+2]===0&&c.data[p+3]===255))return!1}return!0}function dC(o,t,i,r,l){const c=o.getImageData(t,i,r,l);for(let d=0;d<r;d++)for(let h=0;h<l;h++){const p=(d+h*r)*4;if(!(c.data[p+0]===255&&c.data[p+1]===255&&c.data[p+2]===255&&c.data[p+3]===255))return!1}return!0}function pC(o){const t=jc(o.width),i=o.getContext("2d",{willReadFrequently:!0}),r=(h,p,v,g)=>yp(i,h*t,p*t,v*t,g*t),l=(h,p,v,g)=>hC(i,h*t,p*t,v*t,g*t),c=(h,p,v,g)=>dC(i,h*t,p*t,v*t,g*t);return r(50,16,2,4)||r(54,20,2,12)||r(42,48,2,4)||r(46,52,2,12)||l(50,16,2,4)&&l(54,20,2,12)&&l(42,48,2,4)&&l(46,52,2,12)||c(50,16,2,4)&&c(54,20,2,12)&&c(42,48,2,4)&&c(46,52,2,12)?"slim":"default"}function mC(o){if(o.width===o.height*2&&o.height%7===0)return o.height/7;throw new Error(`Bad ears size: ${o.width}x${o.height}`)}function gC(o,t){const i=mC(t);o.width=14*i,o.height=7*i;const r=o.getContext("2d",{willReadFrequently:!0});r.clearRect(0,0,o.width,o.height),r.drawImage(t,0,0,t.width,t.height)}function by(o,t){if(t.width!==t.height&&t.width!==2*t.height)throw new Error(`Bad skin size: ${t.width}x${t.height}`);const i=jc(t.width),r=14*i,l=7*i;o.width=r,o.height=l;const c=o.getContext("2d",{willReadFrequently:!0});c.clearRect(0,0,r,l),c.drawImage(t,24*i,0,r,l,0,0,r,l)}async function bc(o){const t=document.createElement("img");return new Promise((i,r)=>{t.onload=()=>i(t),t.onerror=r,t.crossOrigin="anonymous",typeof o=="string"?t.src=o:(o.crossOrigin!==void 0&&(t.crossOrigin=o.crossOrigin),o.referrerPolicy!==void 0&&(t.referrerPolicy=o.referrerPolicy),t.src=o.src)})}const Ty={type:"change"},ip={type:"start"},Ay={type:"end"},Tc=new Px,wy=new lr,vC=Math.cos(70*V1.DEG2RAD);class _C extends Qr{constructor(t,i){super(),this.object=t,this.domElement=i,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new te,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Fs.ROTATE,MIDDLE:Fs.DOLLY,RIGHT:Fs.PAN},this.touches={ONE:Hs.ROTATE,TWO:Hs.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return h.phi},this.getAzimuthalAngle=function(){return h.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(F){F.addEventListener("keydown",w),this._domElementKeyEvents=F},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",w),this._domElementKeyEvents=null},this.saveState=function(){r.target0.copy(r.target),r.position0.copy(r.object.position),r.zoom0=r.object.zoom},this.reset=function(){r.target.copy(r.target0),r.object.position.copy(r.position0),r.object.zoom=r.zoom0,r.object.updateProjectionMatrix(),r.dispatchEvent(Ty),r.update(),c=l.NONE},this.update=(function(){const F=new te,we=new Zr().setFromUnitVectors(t.up,new te(0,1,0)),je=we.clone().invert(),Fe=new te,Ve=new Zr,rt=new te,vt=2*Math.PI;return function(ke=null){const ge=r.object.position;F.copy(ge).sub(r.target),F.applyQuaternion(we),h.setFromVector3(F),r.autoRotate&&c===l.NONE&&he(R(ke)),r.enableDamping?(h.theta+=p.theta*r.dampingFactor,h.phi+=p.phi*r.dampingFactor):(h.theta+=p.theta,h.phi+=p.phi);let Le=r.minAzimuthAngle,Ie=r.maxAzimuthAngle;isFinite(Le)&&isFinite(Ie)&&(Le<-Math.PI?Le+=vt:Le>Math.PI&&(Le-=vt),Ie<-Math.PI?Ie+=vt:Ie>Math.PI&&(Ie-=vt),Le<=Ie?h.theta=Math.max(Le,Math.min(Ie,h.theta)):h.theta=h.theta>(Le+Ie)/2?Math.max(Le,h.theta):Math.min(Ie,h.theta)),h.phi=Math.max(r.minPolarAngle,Math.min(r.maxPolarAngle,h.phi)),h.makeSafe(),r.enableDamping===!0?r.target.addScaledVector(g,r.dampingFactor):r.target.add(g),r.zoomToCursor&&H||r.object.isOrthographicCamera?h.radius=xe(h.radius):h.radius=xe(h.radius*v),F.setFromSpherical(h),F.applyQuaternion(je),ge.copy(r.target).add(F),r.object.lookAt(r.target),r.enableDamping===!0?(p.theta*=1-r.dampingFactor,p.phi*=1-r.dampingFactor,g.multiplyScalar(1-r.dampingFactor)):(p.set(0,0,0),g.set(0,0,0));let dt=!1;if(r.zoomToCursor&&H){let Et=null;if(r.object.isPerspectiveCamera){const zt=F.length();Et=xe(zt*v);const zn=zt-Et;r.object.position.addScaledVector(O,zn),r.object.updateMatrixWorld()}else if(r.object.isOrthographicCamera){const zt=new te(B.x,B.y,0);zt.unproject(r.object),r.object.zoom=Math.max(r.minZoom,Math.min(r.maxZoom,r.object.zoom/v)),r.object.updateProjectionMatrix(),dt=!0;const zn=new te(B.x,B.y,0);zn.unproject(r.object),r.object.position.sub(zn).add(zt),r.object.updateMatrixWorld(),Et=F.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),r.zoomToCursor=!1;Et!==null&&(this.screenSpacePanning?r.target.set(0,0,-1).transformDirection(r.object.matrix).multiplyScalar(Et).add(r.object.position):(Tc.origin.copy(r.object.position),Tc.direction.set(0,0,-1).transformDirection(r.object.matrix),Math.abs(r.object.up.dot(Tc.direction))<vC?t.lookAt(r.target):(wy.setFromNormalAndCoplanarPoint(r.object.up,r.target),Tc.intersectPlane(wy,r.target))))}else r.object.isOrthographicCamera&&(r.object.zoom=Math.max(r.minZoom,Math.min(r.maxZoom,r.object.zoom/v)),r.object.updateProjectionMatrix(),dt=!0);return v=1,H=!1,dt||Fe.distanceToSquared(r.object.position)>d||8*(1-Ve.dot(r.object.quaternion))>d||rt.distanceToSquared(r.target)>0?(r.dispatchEvent(Ty),Fe.copy(r.object.position),Ve.copy(r.object.quaternion),rt.copy(r.target),dt=!1,!0):!1}})(),this.dispose=function(){r.domElement.removeEventListener("contextmenu",Ce),r.domElement.removeEventListener("pointerdown",Be),r.domElement.removeEventListener("pointercancel",ht),r.domElement.removeEventListener("wheel",P),r.domElement.removeEventListener("pointermove",$e),r.domElement.removeEventListener("pointerup",ht),r._domElementKeyEvents!==null&&(r._domElementKeyEvents.removeEventListener("keydown",w),r._domElementKeyEvents=null)};const r=this,l={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6};let c=l.NONE;const d=1e-6,h=new Sy,p=new Sy;let v=1;const g=new te,m=new Qe,_=new Qe,M=new Qe,b=new Qe,A=new Qe,S=new Qe,x=new Qe,z=new Qe,D=new Qe,O=new te,B=new Qe;let H=!1;const C=[],J={};function R(F){return F!==null?2*Math.PI/60*r.autoRotateSpeed*F:2*Math.PI/60/60*r.autoRotateSpeed}function N(){return Math.pow(.95,r.zoomSpeed)}function he(F){p.theta-=F}function oe(F){p.phi-=F}const W=(function(){const F=new te;return function(je,Fe){F.setFromMatrixColumn(Fe,0),F.multiplyScalar(-je),g.add(F)}})(),ie=(function(){const F=new te;return function(je,Fe){r.screenSpacePanning===!0?F.setFromMatrixColumn(Fe,1):(F.setFromMatrixColumn(Fe,0),F.crossVectors(r.object.up,F)),F.multiplyScalar(je),g.add(F)}})(),$=(function(){const F=new te;return function(je,Fe){const Ve=r.domElement;if(r.object.isPerspectiveCamera){const rt=r.object.position;F.copy(rt).sub(r.target);let vt=F.length();vt*=Math.tan(r.object.fov/2*Math.PI/180),W(2*je*vt/Ve.clientHeight,r.object.matrix),ie(2*Fe*vt/Ve.clientHeight,r.object.matrix)}else r.object.isOrthographicCamera?(W(je*(r.object.right-r.object.left)/r.object.zoom/Ve.clientWidth,r.object.matrix),ie(Fe*(r.object.top-r.object.bottom)/r.object.zoom/Ve.clientHeight,r.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),r.enablePan=!1)}})();function X(F){r.object.isPerspectiveCamera||r.object.isOrthographicCamera?v/=F:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),r.enableZoom=!1)}function Y(F){r.object.isPerspectiveCamera||r.object.isOrthographicCamera?v*=F:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),r.enableZoom=!1)}function ee(F){if(!r.zoomToCursor)return;H=!0;const we=r.domElement.getBoundingClientRect(),je=F.clientX-we.left,Fe=F.clientY-we.top,Ve=we.width,rt=we.height;B.x=je/Ve*2-1,B.y=-(Fe/rt)*2+1,O.set(B.x,B.y,1).unproject(r.object).sub(r.object.position).normalize()}function xe(F){return Math.max(r.minDistance,Math.min(r.maxDistance,F))}function fe(F){m.set(F.clientX,F.clientY)}function re(F){ee(F),x.set(F.clientX,F.clientY)}function se(F){b.set(F.clientX,F.clientY)}function Oe(F){_.set(F.clientX,F.clientY),M.subVectors(_,m).multiplyScalar(r.rotateSpeed);const we=r.domElement;he(2*Math.PI*M.x/we.clientHeight),oe(2*Math.PI*M.y/we.clientHeight),m.copy(_),r.update()}function L(F){z.set(F.clientX,F.clientY),D.subVectors(z,x),D.y>0?X(N()):D.y<0&&Y(N()),x.copy(z),r.update()}function K(F){A.set(F.clientX,F.clientY),S.subVectors(A,b).multiplyScalar(r.panSpeed),$(S.x,S.y),b.copy(A),r.update()}function Te(F){ee(F),F.deltaY<0?Y(N()):F.deltaY>0&&X(N()),r.update()}function k(F){let we=!1;switch(F.code){case r.keys.UP:F.ctrlKey||F.metaKey||F.shiftKey?oe(2*Math.PI*r.rotateSpeed/r.domElement.clientHeight):$(0,r.keyPanSpeed),we=!0;break;case r.keys.BOTTOM:F.ctrlKey||F.metaKey||F.shiftKey?oe(-2*Math.PI*r.rotateSpeed/r.domElement.clientHeight):$(0,-r.keyPanSpeed),we=!0;break;case r.keys.LEFT:F.ctrlKey||F.metaKey||F.shiftKey?he(2*Math.PI*r.rotateSpeed/r.domElement.clientHeight):$(r.keyPanSpeed,0),we=!0;break;case r.keys.RIGHT:F.ctrlKey||F.metaKey||F.shiftKey?he(-2*Math.PI*r.rotateSpeed/r.domElement.clientHeight):$(-r.keyPanSpeed,0),we=!0;break}we&&(F.preventDefault(),r.update())}function pe(){if(C.length===1)m.set(C[0].pageX,C[0].pageY);else{const F=.5*(C[0].pageX+C[1].pageX),we=.5*(C[0].pageY+C[1].pageY);m.set(F,we)}}function be(){if(C.length===1)b.set(C[0].pageX,C[0].pageY);else{const F=.5*(C[0].pageX+C[1].pageX),we=.5*(C[0].pageY+C[1].pageY);b.set(F,we)}}function He(){const F=C[0].pageX-C[1].pageX,we=C[0].pageY-C[1].pageY,je=Math.sqrt(F*F+we*we);x.set(0,je)}function Ae(){r.enableZoom&&He(),r.enablePan&&be()}function j(){r.enableZoom&&He(),r.enableRotate&&pe()}function Re(F){if(C.length==1)_.set(F.pageX,F.pageY);else{const je=me(F),Fe=.5*(F.pageX+je.x),Ve=.5*(F.pageY+je.y);_.set(Fe,Ve)}M.subVectors(_,m).multiplyScalar(r.rotateSpeed);const we=r.domElement;he(2*Math.PI*M.x/we.clientHeight),oe(2*Math.PI*M.y/we.clientHeight),m.copy(_)}function Ue(F){if(C.length===1)A.set(F.pageX,F.pageY);else{const we=me(F),je=.5*(F.pageX+we.x),Fe=.5*(F.pageY+we.y);A.set(je,Fe)}S.subVectors(A,b).multiplyScalar(r.panSpeed),$(S.x,S.y),b.copy(A)}function _e(F){const we=me(F),je=F.pageX-we.x,Fe=F.pageY-we.y,Ve=Math.sqrt(je*je+Fe*Fe);z.set(0,Ve),D.set(0,Math.pow(z.y/x.y,r.zoomSpeed)),X(D.y),x.copy(z)}function De(F){r.enableZoom&&_e(F),r.enablePan&&Ue(F)}function Ke(F){r.enableZoom&&_e(F),r.enableRotate&&Re(F)}function Be(F){r.enabled!==!1&&(C.length===0&&(r.domElement.setPointerCapture(F.pointerId),r.domElement.addEventListener("pointermove",$e),r.domElement.addEventListener("pointerup",ht)),Pe(F),F.pointerType==="touch"?de(F):Pt(F))}function $e(F){r.enabled!==!1&&(F.pointerType==="touch"?Ne(F):Kt(F))}function ht(F){qe(F),C.length===0&&(r.domElement.releasePointerCapture(F.pointerId),r.domElement.removeEventListener("pointermove",$e),r.domElement.removeEventListener("pointerup",ht)),r.dispatchEvent(Ay),c=l.NONE}function Pt(F){let we;switch(F.button){case 0:we=r.mouseButtons.LEFT;break;case 1:we=r.mouseButtons.MIDDLE;break;case 2:we=r.mouseButtons.RIGHT;break;default:we=-1}switch(we){case Fs.DOLLY:if(r.enableZoom===!1)return;re(F),c=l.DOLLY;break;case Fs.ROTATE:if(F.ctrlKey||F.metaKey||F.shiftKey){if(r.enablePan===!1)return;se(F),c=l.PAN}else{if(r.enableRotate===!1)return;fe(F),c=l.ROTATE}break;case Fs.PAN:if(F.ctrlKey||F.metaKey||F.shiftKey){if(r.enableRotate===!1)return;fe(F),c=l.ROTATE}else{if(r.enablePan===!1)return;se(F),c=l.PAN}break;default:c=l.NONE}c!==l.NONE&&r.dispatchEvent(ip)}function Kt(F){switch(c){case l.ROTATE:if(r.enableRotate===!1)return;Oe(F);break;case l.DOLLY:if(r.enableZoom===!1)return;L(F);break;case l.PAN:if(r.enablePan===!1)return;K(F);break}}function P(F){r.enabled===!1||r.enableZoom===!1||c!==l.NONE||(F.preventDefault(),r.dispatchEvent(ip),Te(F),r.dispatchEvent(Ay))}function w(F){r.enabled===!1||r.enablePan===!1||k(F)}function de(F){switch(ze(F),C.length){case 1:switch(r.touches.ONE){case Hs.ROTATE:if(r.enableRotate===!1)return;pe(),c=l.TOUCH_ROTATE;break;case Hs.PAN:if(r.enablePan===!1)return;be(),c=l.TOUCH_PAN;break;default:c=l.NONE}break;case 2:switch(r.touches.TWO){case Hs.DOLLY_PAN:if(r.enableZoom===!1&&r.enablePan===!1)return;Ae(),c=l.TOUCH_DOLLY_PAN;break;case Hs.DOLLY_ROTATE:if(r.enableZoom===!1&&r.enableRotate===!1)return;j(),c=l.TOUCH_DOLLY_ROTATE;break;default:c=l.NONE}break;default:c=l.NONE}c!==l.NONE&&r.dispatchEvent(ip)}function Ne(F){switch(ze(F),c){case l.TOUCH_ROTATE:if(r.enableRotate===!1)return;Re(F),r.update();break;case l.TOUCH_PAN:if(r.enablePan===!1)return;Ue(F),r.update();break;case l.TOUCH_DOLLY_PAN:if(r.enableZoom===!1&&r.enablePan===!1)return;De(F),r.update();break;case l.TOUCH_DOLLY_ROTATE:if(r.enableZoom===!1&&r.enableRotate===!1)return;Ke(F),r.update();break;default:c=l.NONE}}function Ce(F){r.enabled!==!1&&F.preventDefault()}function Pe(F){C.push(F)}function qe(F){delete J[F.pointerId];for(let we=0;we<C.length;we++)if(C[we].pointerId==F.pointerId){C.splice(we,1);return}}function ze(F){let we=J[F.pointerId];we===void 0&&(we=new Qe,J[F.pointerId]=we),we.set(F.pageX,F.pageY)}function me(F){const we=F.pointerId===C[0].pointerId?C[1]:C[0];return J[we.pointerId]}r.domElement.addEventListener("contextmenu",Ce),r.domElement.addEventListener("pointerdown",Be),r.domElement.addEventListener("pointercancel",ht),r.domElement.addEventListener("wheel",P,{passive:!1}),this.update()}}const yC={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class kc{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const xC=new Wx(-1,1,1,-1,0,1),Lp=new Ca;Lp.setAttribute("position",new Aa([-1,3,0,-1,-1,0,3,-1,0],3));Lp.setAttribute("uv",new Aa([0,2,0,0,2,0],2));class SC{constructor(t){this._mesh=new jt(Lp,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,xC)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}}class iS extends kc{constructor(t,i){super(),this.textureID=i!==void 0?i:"tDiffuse",t instanceof Ra?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=Vx.clone(t.uniforms),this.material=new Ra({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this.fsQuad=new SC(this.material)}render(t,i,r){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=r.texture),this.fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this.fsQuad.render(t)):(t.setRenderTarget(i),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this.fsQuad.render(t))}dispose(){this.material.dispose(),this.fsQuad.dispose()}}class Ry extends kc{constructor(t,i){super(),this.scene=t,this.camera=i,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,i,r){const l=t.getContext(),c=t.state;c.buffers.color.setMask(!1),c.buffers.depth.setMask(!1),c.buffers.color.setLocked(!0),c.buffers.depth.setLocked(!0);let d,h;this.inverse?(d=0,h=1):(d=1,h=0),c.buffers.stencil.setTest(!0),c.buffers.stencil.setOp(l.REPLACE,l.REPLACE,l.REPLACE),c.buffers.stencil.setFunc(l.ALWAYS,d,4294967295),c.buffers.stencil.setClear(h),c.buffers.stencil.setLocked(!0),t.setRenderTarget(r),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(i),this.clear&&t.clear(),t.render(this.scene,this.camera),c.buffers.color.setLocked(!1),c.buffers.depth.setLocked(!1),c.buffers.color.setMask(!0),c.buffers.depth.setMask(!0),c.buffers.stencil.setLocked(!1),c.buffers.stencil.setFunc(l.EQUAL,1,4294967295),c.buffers.stencil.setOp(l.KEEP,l.KEEP,l.KEEP),c.buffers.stencil.setLocked(!0)}}class MC extends kc{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}}class EC{constructor(t,i){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),i===void 0){const r=t.getSize(new Qe);this._width=r.width,this._height=r.height,i=new wa(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:mo}),i.texture.name="EffectComposer.rt1"}else this._width=i.width,this._height=i.height;this.renderTarget1=i,this.renderTarget2=i.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new iS(yC),this.copyPass.material.blending=Ta,this.clock=new nS}swapBuffers(){const t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,i){this.passes.splice(i,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){const i=this.passes.indexOf(t);i!==-1&&this.passes.splice(i,1)}isLastEnabledPass(t){for(let i=t+1;i<this.passes.length;i++)if(this.passes[i].enabled)return!1;return!0}render(t){t===void 0&&(t=this.clock.getDelta());const i=this.renderer.getRenderTarget();let r=!1;for(let l=0,c=this.passes.length;l<c;l++){const d=this.passes[l];if(d.enabled!==!1){if(d.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(l),d.render(this.renderer,this.writeBuffer,this.readBuffer,t,r),d.needsSwap){if(r){const h=this.renderer.getContext(),p=this.renderer.state.buffers.stencil;p.setFunc(h.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),p.setFunc(h.EQUAL,1,4294967295)}this.swapBuffers()}Ry!==void 0&&(d instanceof Ry?r=!0:d instanceof MC&&(r=!1))}}this.renderer.setRenderTarget(i)}reset(t){if(t===void 0){const i=this.renderer.getSize(new Qe);this._pixelRatio=this.renderer.getPixelRatio(),this._width=i.width,this._height=i.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,i){this._width=t,this._height=i;const r=this._width*this._pixelRatio,l=this._height*this._pixelRatio;this.renderTarget1.setSize(r,l),this.renderTarget2.setSize(r,l);for(let c=0;c<this.passes.length;c++)this.passes[c].setSize(r,l)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class bC extends kc{constructor(t,i,r=null,l=null,c=null){super(),this.scene=t,this.camera=i,this.overrideMaterial=r,this.clearColor=l,this.clearAlpha=c,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this._oldClearColor=new Tt}render(t,i,r){const l=t.autoClear;t.autoClear=!1;let c,d;this.overrideMaterial!==null&&(d=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor)),this.clearAlpha!==null&&(c=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:r),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(c),this.overrideMaterial!==null&&(this.scene.overrideMaterial=d),t.autoClear=l}}const TC={uniforms:{tDiffuse:{value:null},resolution:{value:new Qe(1/1024,1/512)}},vertexShader:`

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
	`};class AC extends JR{constructor(t="",i={}){const r=new $x({transparent:!0,alphaTest:1e-5});super(r),Object.defineProperty(this,"painted",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"text",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"font",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"margin",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"textStyle",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"backgroundStyle",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"height",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"textMaterial",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),this.textMaterial=r,this.text=t,this.font=i.font===void 0?"48px Minecraft":i.font,this.margin=i.margin===void 0?[5,10,5,10]:i.margin,this.textStyle=i.textStyle===void 0?"white":i.textStyle,this.backgroundStyle=i.backgroundStyle===void 0?"rgba(0,0,0,.25)":i.backgroundStyle,this.height=i.height===void 0?4:i.height,(i.repaintAfterLoaded===void 0?!0:i.repaintAfterLoaded)&&!document.fonts.check(this.font,this.text)?(this.paint(),this.painted=this.loadAndPaint()):(this.paint(),this.painted=Promise.resolve())}async loadAndPaint(){await document.fonts.load(this.font,this.text),this.paint()}paint(){const t=document.createElement("canvas");let i=t.getContext("2d");i.font=this.font;const r=i.measureText(this.text);t.width=this.margin[3]+r.actualBoundingBoxLeft+r.actualBoundingBoxRight+this.margin[1],t.height=this.margin[0]+r.actualBoundingBoxAscent+r.actualBoundingBoxDescent+this.margin[2],i=t.getContext("2d"),i.font=this.font,i.fillStyle=this.backgroundStyle,i.fillRect(0,0,t.width,t.height),i.fillStyle=this.textStyle,i.fillText(this.text,this.margin[3]+r.actualBoundingBoxLeft,this.margin[0]+r.actualBoundingBoxAscent);const l=new Dc(t);l.magFilter=en,l.minFilter=en,this.textMaterial.map=l,this.textMaterial.needsUpdate=!0,this.scale.x=t.width/t.height*this.height,this.scale.y=this.height}}class wC{constructor(t={}){Object.defineProperty(this,"canvas",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"scene",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"camera",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"renderer",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"controls",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"playerObject",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"playerWrapper",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"globalLight",{enumerable:!0,configurable:!0,writable:!0,value:new nC(16777215,3)}),Object.defineProperty(this,"cameraLight",{enumerable:!0,configurable:!0,writable:!0,value:new tC(16777215,.6)}),Object.defineProperty(this,"composer",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"renderPass",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"fxaaPass",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"skinCanvas",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"capeCanvas",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"earsCanvas",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"skinTexture",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"capeTexture",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"earsTexture",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"backgroundTexture",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"_disposed",{enumerable:!0,configurable:!0,writable:!0,value:!1}),Object.defineProperty(this,"_renderPaused",{enumerable:!0,configurable:!0,writable:!0,value:!1}),Object.defineProperty(this,"_zoom",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"isUserRotating",{enumerable:!0,configurable:!0,writable:!0,value:!1}),Object.defineProperty(this,"autoRotate",{enumerable:!0,configurable:!0,writable:!0,value:!1}),Object.defineProperty(this,"autoRotateSpeed",{enumerable:!0,configurable:!0,writable:!0,value:1}),Object.defineProperty(this,"_animation",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"clock",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"animationID",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"onContextLost",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"onContextRestored",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"_pixelRatio",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"devicePixelRatioQuery",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"onDevicePixelRatioChange",{enumerable:!0,configurable:!0,writable:!0,value:void 0}),Object.defineProperty(this,"_nameTag",{enumerable:!0,configurable:!0,writable:!0,value:null}),Object.defineProperty(this,"nameTagYOffset",{enumerable:!0,configurable:!0,writable:!0,value:20}),this.canvas=t.canvas===void 0?document.createElement("canvas"):t.canvas,this.skinCanvas=document.createElement("canvas"),this.capeCanvas=document.createElement("canvas"),this.earsCanvas=document.createElement("canvas"),this.scene=new QR,this.camera=new oi,this.camera.add(this.cameraLight),this.scene.add(this.camera),this.scene.add(this.globalLight),yi.enabled=!1,this.renderer=new Jx({canvas:this.canvas,preserveDrawingBuffer:t.preserveDrawingBuffer===!0}),this.onDevicePixelRatioChange=()=>{this.renderer.setPixelRatio(window.devicePixelRatio),this.updateComposerSize(),this._pixelRatio==="match-device"&&(this.devicePixelRatioQuery=matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`),this.devicePixelRatioQuery.addEventListener("change",this.onDevicePixelRatioChange,{once:!0}))},t.pixelRatio===void 0||t.pixelRatio==="match-device"?(this._pixelRatio="match-device",this.devicePixelRatioQuery=matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`),this.devicePixelRatioQuery.addEventListener("change",this.onDevicePixelRatioChange,{once:!0}),this.renderer.setPixelRatio(window.devicePixelRatio)):(this._pixelRatio=t.pixelRatio,this.devicePixelRatioQuery=null,this.renderer.setPixelRatio(t.pixelRatio)),this.renderer.setClearColor(0,0);let i;this.renderer.capabilities.isWebGL2&&(i=new wa(0,0,{depthTexture:new Kx(0,0,Ea)})),this.composer=new EC(this.renderer,i),this.renderPass=new bC(this.scene,this.camera),this.fxaaPass=new iS(TC),this.composer.addPass(this.renderPass),this.composer.addPass(this.fxaaPass),this.playerObject=new oC,this.playerObject.name="player",this.playerObject.skin.visible=!1,this.playerObject.cape.visible=!1,this.playerWrapper=new Cn,this.playerWrapper.add(this.playerObject),this.scene.add(this.playerWrapper),this.controls=new _C(this.camera,this.canvas),this.controls.enablePan=!1,this.controls.minDistance=10,this.controls.maxDistance=256,t.enableControls===!1&&(this.controls.enabled=!1),t.skin!==void 0&&this.loadSkin(t.skin,{model:t.model,ears:t.ears==="current-skin"}),t.cape!==void 0&&this.loadCape(t.cape),t.ears!==void 0&&t.ears!=="current-skin"&&this.loadEars(t.ears.source,{textureType:t.ears.textureType}),t.width!==void 0&&(this.width=t.width),t.height!==void 0&&(this.height=t.height),t.background!==void 0&&(this.background=t.background),t.panorama!==void 0&&this.loadPanorama(t.panorama),t.nameTag!==void 0&&(this.nameTag=t.nameTag),this.camera.position.z=1,this._zoom=t.zoom===void 0?.9:t.zoom,this.fov=t.fov===void 0?50:t.fov,this._animation=t.animation===void 0?null:t.animation,this.clock=new nS,t.renderPaused===!0?(this._renderPaused=!0,this.animationID=null):this.animationID=window.requestAnimationFrame(()=>this.draw()),this.onContextLost=r=>{r.preventDefault(),this.animationID!==null&&(window.cancelAnimationFrame(this.animationID),this.animationID=null)},this.onContextRestored=()=>{this.renderer.setClearColor(0,0),!this._renderPaused&&!this._disposed&&this.animationID===null&&(this.animationID=window.requestAnimationFrame(()=>this.draw()))},this.canvas.addEventListener("webglcontextlost",this.onContextLost,!1),this.canvas.addEventListener("webglcontextrestored",this.onContextRestored,!1),this.canvas.addEventListener("mousedown",()=>{this.isUserRotating=!0},!1),this.canvas.addEventListener("mouseup",()=>{this.isUserRotating=!1},!1),this.canvas.addEventListener("touchmove",r=>{r.touches.length===1?this.isUserRotating=!0:this.isUserRotating=!1},!1),this.canvas.addEventListener("touchend",()=>{this.isUserRotating=!1},!1)}updateComposerSize(){this.composer.setSize(this.width,this.height);const t=this.renderer.getPixelRatio();this.composer.setPixelRatio(t),this.fxaaPass.material.uniforms.resolution.value.x=1/(this.width*t),this.fxaaPass.material.uniforms.resolution.value.y=1/(this.height*t)}recreateSkinTexture(){this.skinTexture!==null&&this.skinTexture.dispose(),this.skinTexture=new Dc(this.skinCanvas),this.skinTexture.magFilter=en,this.skinTexture.minFilter=en,this.playerObject.skin.map=this.skinTexture}recreateCapeTexture(){this.capeTexture!==null&&this.capeTexture.dispose(),this.capeTexture=new Dc(this.capeCanvas),this.capeTexture.magFilter=en,this.capeTexture.minFilter=en,this.playerObject.cape.map=this.capeTexture,this.playerObject.elytra.map=this.capeTexture}recreateEarsTexture(){this.earsTexture!==null&&this.earsTexture.dispose(),this.earsTexture=new Dc(this.earsCanvas),this.earsTexture.magFilter=en,this.earsTexture.minFilter=en,this.playerObject.ears.map=this.earsTexture}loadSkin(t,i={}){if(t===null)this.resetSkin();else if(Ec(t))uC(this.skinCanvas,t),this.recreateSkinTexture(),i.model===void 0||i.model==="auto-detect"?this.playerObject.skin.modelType=pC(this.skinCanvas):this.playerObject.skin.modelType=i.model,i.makeVisible!==!1&&(this.playerObject.skin.visible=!0),(i.ears===!0||i.ears=="load-only")&&(by(this.earsCanvas,t),this.recreateEarsTexture(),i.ears===!0&&(this.playerObject.ears.visible=!0,this._nameTag&&(this.nameTagYOffset=25,this._nameTag.position.y=this.nameTagYOffset)));else return bc(t).then(r=>this.loadSkin(r,i))}resetSkin(){this.playerObject.skin.visible=!1,this.playerObject.skin.map=null,this.skinTexture!==null&&(this.skinTexture.dispose(),this.skinTexture=null)}loadCape(t,i={}){if(t===null)this.resetCape();else if(Ec(t))fC(this.capeCanvas,t),this.recreateCapeTexture(),i.makeVisible!==!1&&(this.playerObject.backEquipment=i.backEquipment===void 0?"cape":i.backEquipment);else return bc(t).then(r=>this.loadCape(r,i))}resetCape(){this.playerObject.backEquipment=null,this.playerObject.cape.map=null,this.playerObject.elytra.map=null,this.capeTexture!==null&&(this.capeTexture.dispose(),this.capeTexture=null)}loadEars(t,i={}){if(t===null)this.resetEars();else if(Ec(t))i.textureType==="skin"?by(this.earsCanvas,t):gC(this.earsCanvas,t),this.recreateEarsTexture(),i.makeVisible!==!1&&(this.playerObject.ears.visible=!0,this._nameTag&&(this.nameTagYOffset=25,this._nameTag.position.y=this.nameTagYOffset));else return bc(t).then(r=>this.loadEars(r,i))}resetEars(){this.playerObject.ears.visible=!1,this._nameTag&&(this.nameTagYOffset=20,this._nameTag.position.y=this.nameTagYOffset),this.playerObject.ears.map=null,this.earsTexture!==null&&(this.earsTexture.dispose(),this.earsTexture=null)}loadPanorama(t){return this.loadBackground(t,Oc)}loadBackground(t,i){if(Ec(t))this.backgroundTexture!==null&&this.backgroundTexture.dispose(),this.backgroundTexture=new On,this.backgroundTexture.image=t,i!==void 0&&(this.backgroundTexture.mapping=i),this.backgroundTexture.needsUpdate=!0,this.scene.background=this.backgroundTexture;else return bc(t).then(r=>this.loadBackground(r,i))}draw(){const t=this.clock.getDelta();this._animation!==null&&(this._animation.update(this.playerObject,t),this._nameTag&&(this._nameTag.position.y=this.playerObject.skin.head.getWorldPosition(new te).y+this.nameTagYOffset-8)),this.autoRotate&&(this.controls.enableRotate&&this.isUserRotating||(this.playerWrapper.rotation.y+=t*this.autoRotateSpeed)),this.controls.update(),this.render(),this.animationID=window.requestAnimationFrame(()=>this.draw())}render(){this.composer.render()}setSize(t,i){this.camera.aspect=t/i,this.camera.updateProjectionMatrix(),this.renderer.setSize(t,i),this.updateComposerSize()}dispose(){this._disposed=!0,this.canvas.removeEventListener("webglcontextlost",this.onContextLost,!1),this.canvas.removeEventListener("webglcontextrestored",this.onContextRestored,!1),this.devicePixelRatioQuery!==null&&(this.devicePixelRatioQuery.removeEventListener("change",this.onDevicePixelRatioChange),this.devicePixelRatioQuery=null),this.animationID!==null&&(window.cancelAnimationFrame(this.animationID),this.animationID=null),this.controls.dispose(),this.renderer.dispose(),this.resetSkin(),this.resetCape(),this.resetEars(),this.background=null,this.fxaaPass.fsQuad.dispose()}get disposed(){return this._disposed}get renderPaused(){return this._renderPaused}set renderPaused(t){this._renderPaused=t,this._renderPaused&&this.animationID!==null?(window.cancelAnimationFrame(this.animationID),this.animationID=null,this.clock.stop(),this.clock.autoStart=!0):!this._renderPaused&&!this._disposed&&!this.renderer.getContext().isContextLost()&&this.animationID==null&&(this.animationID=window.requestAnimationFrame(()=>this.draw()))}get width(){return this.renderer.getSize(new Qe).width}set width(t){this.setSize(t,this.height)}get height(){return this.renderer.getSize(new Qe).height}set height(t){this.setSize(this.width,t)}get background(){return this.scene.background}set background(t){t===null||t instanceof Tt||t instanceof On?this.scene.background=t:this.scene.background=new Tt(t),this.backgroundTexture!==null&&t!==this.backgroundTexture&&(this.backgroundTexture.dispose(),this.backgroundTexture=null)}adjustCameraDistance(){let t=4.5+16.5/Math.tan(this.fov/180*Math.PI/2)/this.zoom;t<10?t=10:t>256&&(t=256),this.camera.position.multiplyScalar(t/this.camera.position.length()),this.camera.updateProjectionMatrix()}resetCameraPose(){this.camera.position.set(0,0,1),this.camera.rotation.set(0,0,0),this.adjustCameraDistance()}get fov(){return this.camera.fov}set fov(t){this.camera.fov=t,this.adjustCameraDistance()}get zoom(){return this._zoom}set zoom(t){this._zoom=t,this.adjustCameraDistance()}get pixelRatio(){return this._pixelRatio}set pixelRatio(t){t==="match-device"?this._pixelRatio!=="match-device"&&(this._pixelRatio=t,this.onDevicePixelRatioChange()):(this._pixelRatio==="match-device"&&this.devicePixelRatioQuery!==null&&(this.devicePixelRatioQuery.removeEventListener("change",this.onDevicePixelRatioChange),this.devicePixelRatioQuery=null),this._pixelRatio=t,this.renderer.setPixelRatio(t),this.updateComposerSize())}get animation(){return this._animation}set animation(t){this._animation!==t&&(this.playerObject.resetJoints(),this.playerObject.position.set(0,0,0),this.playerObject.rotation.set(0,0,0),this._nameTag&&(this._nameTag.position.y=this.nameTagYOffset),this.clock.stop(),this.clock.autoStart=!0),t!==null&&(t.progress=0),this._animation=t}get nameTag(){return this._nameTag}set nameTag(t){this._nameTag!==null&&this.playerWrapper.remove(this._nameTag),t!==null&&(t instanceof Pn||(t=new AC(t)),this.playerWrapper.add(t),this.nameTagYOffset=this.playerObject.ears.visible?25:20,t.position.y=this.nameTagYOffset),this._nameTag=t}}const Tl=()=>({image:"",x:0,y:0,scale:1,brightness:100,contrast:100,saturation:100,mirror:!1}),Bc=()=>({name:"Untitled cloak",width:1024,front:Tl(),back:Tl(),wing:Tl()});async function RC(o,t){const i=async(d,h,p,v,g)=>{const m=await Cl(d),_=m.width/64,M=document.createElement("canvas");return M.width=v*_,M.height=g*_,M.getContext("2d").drawImage(m,h*_,p*_,v*_,g*_,0,0,M.width,M.height),{...Tl(),image:M.toDataURL("image/png")}},[r,l,c]=await Promise.all([i(o,1,1,10,16),i(o,12,1,10,16),i(t||o,22,0,24,22)]);return{front:r,back:l,wing:c,atlas:o,elytraAtlas:t||o}}const xl=new Map;function Cl(o){if(!xl.has(o)){const t=new Promise((i,r)=>{const l=new Image;l.onload=()=>i(l),l.onerror=()=>r(new Error("Could not read image")),l.src=o});xl.size>12&&xl.clear(),xl.set(o,t)}return xl.get(o)}function CC(o,t,i){o.beginPath();for(const[r,l,c,d]of vx)o.rect((r-22)/24*t,l/22*i,c/24*t,d/22*i);o.clip()}async function Lc(o,t,i=!1){const r=o.getContext("2d"),l=o.width,c=o.height;if(r.clearRect(0,0,l,c),!t.image)return;const d=await Cl(t.image);r.save(),i&&CC(r,l,c),r.filter=`brightness(${t.brightness}%) contrast(${t.contrast}%) saturate(${t.saturation}%)`;const h=Math.max(l/d.width,c/d.height)*t.scale;r.translate(l/2+t.x*l,c/2+t.y*c),r.scale(t.mirror?-1:1,1),r.drawImage(d,-d.width*h/2,-d.height*h/2,d.width*h,d.height*h),r.restore()}async function Up(o,t=o.width){const i=()=>{const p=document.createElement("canvas");return p.width=t,p.height=t/2,p},r=i(),l=i(),c=r.getContext("2d"),d=l.getContext("2d"),h=t/64;if(o.atlas)c.drawImage(await Cl(o.atlas),0,0,t,t/2);else{const p=document.createElement("canvas");p.width=10*h,p.height=16*h,await Lc(p,o.front),c.drawImage(p,h,h);const v=document.createElement("canvas");v.width=10*h,v.height=16*h,await Lc(v,o.back.image?o.back:o.front),c.drawImage(v,12*h,h),c.drawImage(p,0,0,p.width,1,h,0,10*h,h),c.drawImage(p,0,p.height-1,p.width,1,11*h,0,10*h,h),c.drawImage(p,0,0,1,p.height,0,h,h,16*h),c.drawImage(p,p.width-1,0,1,p.height,11*h,h,h,16*h)}if(o.elytraAtlas)d.drawImage(await Cl(o.elytraAtlas),0,0,t,t/2);else{const p=document.createElement("canvas");p.width=24*h,p.height=22*h,await Lc(p,o.wing.image?o.wing:o.front,!0),d.drawImage(p,22*h,0)}return{cape:r.toDataURL("image/png"),elytra:l.toDataURL("image/png")}}async function DC(o){if(o.size>40*1024*1024)throw new Error("Choose an image under 40 MB");if(!["image/png","image/jpeg","image/webp"].includes(o.type))throw new Error("Use PNG, JPEG or WebP");const t=await new Promise((c,d)=>{const h=new FileReader;h.onload=()=>c(String(h.result)),h.onerror=()=>d(new Error("Could not read image")),h.readAsDataURL(o)}),i=await Cl(t);if(i.width*i.height>64*1024*1024)throw new Error("Source image is too large");const r=Math.min(1,4096/Math.max(i.width,i.height)),l=document.createElement("canvas");return l.width=Math.round(i.width*r),l.height=Math.round(i.height*r),l.getContext("2d").drawImage(i,0,0,l.width,l.height),l.toDataURL("image/png")}async function ap(o,t="current"){return new Promise((i,r)=>{const l=indexedDB.open("bloom-cape-studio",1);l.onupgradeneeded=()=>l.result.createObjectStore("draft"),l.onerror=()=>r(l.error),l.onsuccess=()=>{const c=l.result,d=c.transaction("draft",o?"readwrite":"readonly"),h=o?d.objectStore("draft").put(o,t):d.objectStore("draft").get(t);d.oncomplete=()=>{c.close(),i(o||h.result)},d.onerror=()=>{c.close(),r(d.error)}}})}function Uc({title:o,children:t,onClose:i,busy:r=!1,wide:l=!1}){const c=ve.useRef(null);return ve.useEffect(()=>{const d=c.current,h=document.activeElement instanceof HTMLElement?document.activeElement:null;return d==null||d.showModal(),()=>{d==null||d.close(),h==null||h.focus({preventScroll:!0})}},[]),T.jsxs("dialog",{ref:c,"aria-label":o,className:"studio-dialog"+(l?" wide":""),onCancel:d=>{d.preventDefault(),r||i()},children:[T.jsx("h2",{children:o}),t]})}function LC({region:o,wing:t,label:i,onChange:r,onBegin:l,onEnd:c,onUpload:d}){const h=ve.useRef(null),p=ve.useRef(null),v=ve.useRef(null),g=ve.useRef(null);return ve.useEffect(()=>{let m=!0;const _=document.createElement("canvas");return _.width=t?480:300,_.height=t?440:480,Lc(_,o,t).then(()=>{if(m&&h.current){const M=h.current;M.getContext("2d").clearRect(0,0,M.width,M.height),M.getContext("2d").drawImage(_,0,0)}}),()=>{m=!1}},[o,t]),ve.useEffect(()=>()=>{g.current&&clearTimeout(g.current)},[]),ve.useEffect(()=>{const m=p.current,_=M=>M.preventDefault();return m==null||m.addEventListener("wheel",_,{passive:!1}),()=>m==null?void 0:m.removeEventListener("wheel",_)},[]),T.jsxs("div",{className:`texture-frame ${t?"wing":"cape"}`,ref:p,tabIndex:0,role:"group","aria-label":`${i} image framing`,onKeyDown:m=>{["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","-"].includes(m.key)&&(m.preventDefault(),l(),r({...o,x:o.x+(m.key==="ArrowRight"?.01:m.key==="ArrowLeft"?-.01:0),y:o.y+(m.key==="ArrowDown"?.01:m.key==="ArrowUp"?-.01:0),scale:Math.max(.1,Math.min(12,o.scale*(m.key==="+"?1.1:m.key==="-"?.9:1)))}),c())},onWheel:m=>{o.image&&(g.current?clearTimeout(g.current):l(),r({...o,scale:Math.max(.1,Math.min(12,o.scale*Math.exp(-m.deltaY*.002)))}),g.current=setTimeout(()=>{g.current=null,c()},200))},onPointerDown:m=>{o.image&&(m.currentTarget.setPointerCapture(m.pointerId),l(),v.current={x:m.clientX,y:m.clientY,r:o,resize:m.target.dataset.handle})},onPointerMove:m=>{var S;const _=v.current,M=(S=p.current)==null?void 0:S.getBoundingClientRect();if(!_||!M)return;const b=m.clientX-_.x,A=m.clientY-_.y;r(_.resize?{..._.r,scale:Math.max(.1,Math.min(12,_.r.scale*Math.exp((b*(_.resize.includes("r")?1:-1)+A*(_.resize.includes("b")?1:-1))/250)))}:{..._.r,x:_.r.x+b/M.width,y:_.r.y+A/M.height})},onPointerUp:()=>{v.current=null,c()},onPointerCancel:()=>{v.current=null,c()},children:[T.jsx("svg",{className:"uv-guide",viewBox:t?"22 0 24 22":"0 0 10 16",children:t?vx.map(([m,_,M,b],A)=>T.jsx("rect",{x:m,y:_,width:M,height:b},A)):T.jsx("rect",{x:"0",y:"0",width:"10",height:"16"})}),T.jsx("canvas",{ref:h,width:t?480:300,height:t?440:480}),!o.image&&T.jsxs("button",{className:"upload-empty",onClick:d,children:[T.jsx(lp,{size:24}),T.jsx("span",{children:"Drop artwork here"}),T.jsx("small",{children:"or choose an image"})]}),o.image&&T.jsxs(T.Fragment,{children:[T.jsx("i",{className:"frame-boundary"}),["tl","tr","bl","br"].map(m=>T.jsx("i",{"data-handle":m,className:`frame-handle ${m}`},m))]})]})}function aS({project:o,elytra:t}){const i=ve.useRef(null),r=ve.useRef(null),[l,c]=ve.useState(""),[d,h]=ve.useState(!1),[p,v]=ve.useState("Studio");return ve.useEffect(()=>{let g,m;try{const _=document.createElement("canvas");_.width=_.height=64;const M=_.getContext("2d");M.fillStyle="#aca9a5",M.fillRect(0,0,32,16),M.fillStyle="#777572",M.fillRect(0,8,32,2),M.fillRect(24,10,8,3),M.fillStyle="#4d4c4a",M.fillRect(9,12,2,1),M.fillRect(13,12,2,1),M.fillStyle="#626260",M.fillRect(16,16,24,16),M.fillStyle="#777673",M.fillRect(40,16,16,16),M.fillRect(32,48,16,16),M.fillStyle="#aca9a5",M.fillRect(40,29,16,3),M.fillRect(32,61,16,3),M.fillStyle="#444443",M.fillRect(0,16,16,16),M.fillRect(16,48,16,16),M.fillStyle="#30302f",M.fillRect(0,29,16,3),M.fillRect(16,61,16,3),g=new wC({canvas:i.current,width:280,height:300,skin:_,pixelRatio:Math.min(2,devicePixelRatio)}),r.current=g,g.playerObject.rotation.y=Math.PI+.3,g.controls.enablePan=!1,m=new ResizeObserver(([b])=>g==null?void 0:g.setSize(b.contentRect.width,300)),m.observe(i.current.parentElement)}catch{c("3D preview unavailable on this device")}return()=>{m==null||m.disconnect(),g==null||g.dispose(),r.current=null}},[]),ve.useEffect(()=>{let g=!0;h(!1);const m=setTimeout(async()=>{const _=r.current;if(_)try{const M=await Up(o,512);if(!g)return;await _.loadCape(t?M.elytra:M.cape,{backEquipment:t?"elytra":"cape"}),g&&(h(!0),c(""))}catch{g&&c("Could not render preview")}},80);return()=>{g=!1,clearTimeout(m)}},[o,t]),ve.useEffect(()=>{const g=r.current;g&&(g.globalLight.intensity=p==="Flat"?3:2.1,g.cameraLight.intensity=p==="Flat"?0:1.1)},[p]),T.jsxs("div",{className:"cape-preview-stage cosmetic-preview-surface","data-preview-ready":d,children:[T.jsxs("label",{className:"cape-lighting",children:[T.jsx(Cb,{size:14}),T.jsxs("select",{"aria-label":"Preview lighting",value:p,onChange:g=>v(g.target.value),children:[T.jsx("option",{children:"Studio"}),T.jsx("option",{children:"Flat"})]})]}),T.jsx("canvas",{ref:i,"aria-label":"Drag to rotate the 3D preview; scroll to zoom"}),l&&T.jsx("p",{children:l})]})}function UC({texture:o,elytra:t,name:i}){const[r,l]=ve.useState(!1),c=ve.useMemo(()=>({...Bc(),name:i,atlas:"data:image/png;base64,"+o,elytraAtlas:"data:image/png;base64,"+(t||o)}),[i,o,t]);return T.jsxs("section",{className:"cape-review-preview","aria-label":i+" preview",children:[T.jsxs("div",{className:"cape-tabs",children:[T.jsx("button",{"aria-pressed":!r,onClick:()=>l(!1),children:"Cloak preview"}),T.jsx("button",{"aria-pressed":r,onClick:()=>l(!0),children:"Elytra preview"})]}),T.jsx(aS,{project:c,elytra:r})]})}function NC({partner:o}={}){const[i,r]=ve.useState(null),[l,c]=ve.useState(()=>(o==null?void 0:o.initial)||Bc()),[d,h]=ve.useState(!1),[p,v]=ve.useState([]),[g,m]=ve.useState("front"),[_,M]=ve.useState(!1),[b,A]=ve.useState(!1),[S,x]=ve.useState(""),[z,D]=ve.useState(""),[O,B]=ve.useState(null),[H,C]=ve.useState([]),[J,R]=ve.useState([]),[N,he]=ve.useState(o?"editor":"library"),[oe,W]=ve.useState(!1),[ie,$]=ve.useState(null),[X,Y]=ve.useState(null),[ee]=ve.useState(()=>null),xe=ve.useRef(null),fe=ve.useRef(null);ve.useEffect(()=>{var _e,De;N==="editor"?(window.scrollTo(0,0),(_e=fe.current)==null||_e.focus({preventScroll:!0})):(De=xe.current)==null||De.focus()},[N]);const re=ve.useRef(l);re.current=l;const se=ve.useRef(null),Oe=ve.useRef(!1);ve.useRef(0),ve.useEffect(()=>()=>{d&&ap(re.current,o==null?void 0:o.draftKey).catch(()=>{})},[d]),ve.useEffect(()=>{let _e=!0;return ap(void 0,o==null?void 0:o.draftKey).then(De=>{_e&&(De&&c(De),h(!0))}).catch(()=>{_e&&(h(!0),x("Device draft storage unavailable"))}),()=>{_e=!1}},[]),ve.useEffect(()=>{if(!d)return;D("Saving draft…");const _e=setTimeout(()=>{ap(l,o==null?void 0:o.draftKey).then(()=>D("Draft saved on this device")).catch(()=>D("Draft could not be saved"))},350);return()=>clearTimeout(_e)},[l,d]);const L=()=>{Oe.current||(Oe.current=!0,C(_e=>[..._e.slice(-29),re.current]),R([]))},K=()=>{Oe.current=!1},Te=_e=>{L(),c(_e),K()},k=()=>{H.length&&(R(_e=>[re.current,..._e]),c(H[H.length-1]),C(_e=>_e.slice(0,-1)))},pe=()=>{J.length&&(C(_e=>[..._e,re.current]),c(J[0]),R(_e=>_e.slice(1)))},be=async _e=>{A(!0),x("");try{await _e()}catch(De){x(De instanceof Error?De.message:String(De))}finally{A(!1)}},He=async(_e,De=g)=>{await be(async()=>{const Ke=await DC(_e);Te({...re.current,[De]:{...Tl(),image:Ke},...De==="wing"?{elytraAtlas:void 0}:{atlas:void 0}})})},Ae=(_e,De=g)=>c(Ke=>({...Ke,[De]:_e,...De==="wing"?{elytraAtlas:void 0}:{atlas:void 0}})),j=()=>{he("library"),Y(null),x("")},Re=()=>be(async()=>{const _e=await Up(l);for(const[De,Ke]of Object.entries(_e)){const Be=document.createElement("a");Be.href=Ke,Be.download=`${l.name.replace(/[^a-z0-9_-]/gi,"-")}-${De==="cape"?"cloak":De}.png`,Be.click()}}),Ue=l[g].image?l[g]:{...l[g],image:g==="front"?"":l.front.image};return d&&(l.capeId||l.atlas||l.front.image||l.back.image||l.wing.image||!["Untitled cloak","Untitled cape"].includes(l.name)||l.width!==1024||l.requiresCode||l.featured||l.shopListed),T.jsxs("main",{className:"cape-workspace","data-view":N,"aria-busy":b,children:[!1,N==="editor"&&T.jsxs(T.Fragment,{children:[T.jsxs("button",{className:"cape-back",onClick:(o==null?void 0:o.onBack)||j,disabled:b,children:[T.jsx(Oy,{size:16})," ",o?"Back to my cosmetics":"Back to library"]}),T.jsxs("header",{className:"cape-heading",children:[T.jsxs("div",{children:[T.jsx("h1",{ref:fe,tabIndex:-1,children:(X==null?void 0:X.name)||(l.capeId||o!=null&&o.initial.front.image?"Edit cloak":"New cloak")}),T.jsx("p",{children:X?Gb(X)+" · Animated":z||"Loading your draft…"})]}),!X&&T.jsxs("div",{className:"actions",children:[o&&T.jsx("button",{disabled:b||!d||!l.front.image&&!l.atlas||!l.name.trim(),onClick:()=>be(()=>o.onSave(l)),children:"Save draft"}),T.jsxs("button",{disabled:b||!d||!l.front.image&&!l.atlas||!l.name.trim(),className:"primary cape-publish","aria-busy":b,onClick:()=>r("code_only"),children:[T.jsx(lp,{size:16}),b?"Working…":"Submit for review"]})]})]}),o&&i&&T.jsx(Uc,{title:"Submit for review",busy:b,onClose:()=>r(null),children:T.jsxs("form",{onSubmit:_e=>{_e.preventDefault(),b||be(async()=>{await o.onSave(l,i),r(null)})},children:[T.jsxs("fieldset",{disabled:b,"aria-label":"Requested availability",children:[T.jsxs("label",{className:"mode-choice",children:[T.jsx("input",{type:"radio",name:"mode",checked:i==="code_only",onChange:()=>r("code_only")}),T.jsxs("span",{children:[T.jsx("b",{children:"Redeem-code only"}),T.jsx("small",{children:"Players unlock this cosmetic with a redemption code."})]})]}),T.jsxs("label",{className:"mode-choice",children:[T.jsx("input",{type:"radio",name:"mode",disabled:!o.publicAvailability,checked:i==="public_catalog",onChange:()=>r("public_catalog")}),T.jsxs("span",{children:[T.jsx("b",{children:"Public catalog"}),T.jsx("small",{children:o.publicAvailability?"After approval, you can publish it on your page for anyone to equip.":"This requires a linked Delight account and a partner service that supports public pages."})]})]})]}),S&&T.jsx("p",{role:"alert",children:S}),T.jsxs("footer",{children:[T.jsx("button",{type:"button",disabled:b,onClick:()=>r(null),children:"Cancel"}),T.jsx("button",{className:"primary",disabled:b,children:b?"Submitting…":"Confirm submission"})]})]})}),S&&!i&&T.jsx("div",{className:"cape-message",role:"status",children:S}),T.jsxs(T.Fragment,{children:[T.jsxs("div",{className:"cape-layout",children:[T.jsxs("section",{className:"cape-editor",children:[T.jsxs("div",{className:"cape-editor-tools",children:[T.jsx("input",{"aria-label":"Cloak name",maxLength:64,value:l.name,disabled:b||!d,onChange:_e=>Te({...l,name:_e.target.value})}),T.jsx("button",{"aria-label":"Undo",disabled:!H.length||b,onClick:k,children:T.jsx(Ub,{size:17})}),T.jsx("button",{"aria-label":"Redo",disabled:!J.length||b,onClick:pe,children:T.jsx(Tb,{size:17})})]}),T.jsxs("fieldset",{disabled:b||!d,className:"cape-edit-controls",children:[T.jsxs("div",{className:"cape-art-heading",children:[T.jsx("h2",{children:"Artwork"}),T.jsx("div",{className:"cape-tabs",role:"group","aria-label":"Artwork face",children:["front","back","wing"].map(_e=>T.jsx("button",{"aria-pressed":g===_e,onClick:()=>{m(_e),M(_e==="wing")},children:_e==="wing"?"Elytra":_e==="front"?"Front":"Back"},_e))})]}),T.jsx("div",{className:"cape-drawing-surface",onDragOver:_e=>_e.preventDefault(),onDrop:_e=>{_e.preventDefault(),_e.dataTransfer.files[0]&&He(_e.dataTransfer.files[0])},children:T.jsx(LC,{label:g==="wing"?"Elytra":"Cloak",wing:g==="wing",region:Ue,onUpload:()=>{var _e;return(_e=se.current)==null?void 0:_e.click()},onBegin:L,onEnd:K,onChange:_e=>Ae(_e,g)})}),T.jsxs("div",{className:"cape-image-tools",children:[T.jsxs("button",{onClick:()=>{var _e;return(_e=se.current)==null?void 0:_e.click()},children:[T.jsx(lp,{size:16}),"Upload ",g==="wing"?"elytra":g," image"]}),T.jsxs("button",{disabled:!Ue.image,onClick:()=>{L(),Ae({...Ue,x:0,y:0,scale:1}),K()},children:[T.jsx(wb,{size:16}),"Fit"]}),T.jsxs("button",{disabled:!Ue.image,"aria-pressed":Ue.mirror,onClick:()=>{L(),Ae({...Ue,mirror:!Ue.mirror}),K()},children:[T.jsx(Lb,{size:16}),"Mirror"]})]}),T.jsx("p",{className:"cape-frame-help",children:g!=="front"&&!l[g].image&&l.front.image?"Uses your front artwork. Upload an image to replace it.":"Drag to position · Scroll to zoom · Arrow keys to nudge"})]}),!1]}),T.jsxs("aside",{className:"cape-inspector",children:[T.jsxs("div",{className:"cape-tabs",children:[T.jsx("button",{"aria-pressed":!_,onClick:()=>M(!1),children:"Cloak preview"}),T.jsx("button",{"aria-pressed":_,onClick:()=>M(!0),children:"Elytra preview"})]}),T.jsx(aS,{project:l,elytra:_}),T.jsx("p",{className:"preview-hint",children:"Drag to orbit · Scroll to zoom"}),T.jsxs("fieldset",{disabled:b||!d,children:[T.jsxs("label",{children:["Texture size",T.jsx("select",{"aria-label":"Texture size",value:l.width,onChange:_e=>Te({...l,width:Number(_e.target.value)}),children:[64,256,512,1024,2048,4096].map(_e=>T.jsxs("option",{value:_e,children:[_e," × ",_e/2,_e===4096?" · 4K":""]},_e))})]}),T.jsxs("h3",{children:[g==="wing"?"Elytra":g," adjustments"]}),["brightness","contrast","saturation"].map(_e=>T.jsxs("label",{children:[_e,T.jsxs("output",{children:[Ue[_e],"%"]}),T.jsx("input",{type:"range","aria-label":_e,min:"0",max:"200",value:Ue[_e],onPointerDown:L,onPointerUp:K,onKeyDown:L,onKeyUp:K,onChange:De=>Ae({...Ue,[_e]:Number(De.target.value)})})]},_e)),T.jsxs("button",{onClick:Re,disabled:!l.front.image&&!l.atlas,children:[T.jsx(pb,{size:16}),"Export both textures"]})]})]})]}),T.jsx("input",{ref:se,hidden:!0,type:"file",accept:"image/png,image/jpeg,image/webp",onChange:_e=>{var De;(De=_e.target.files)!=null&&De[0]&&He(_e.target.files[0]),_e.target.value=""}})]})]})]})}const Sl={draft:"Draft",pending:"In review",changes_requested:"Changes requested",rejected:"Rejected",approved:"Approved"},xp=o=>o==="public_catalog"?"Public catalog":"Redeem-code only",Ac="/v1/partner/profile",lo="/v1/partner/capes",rS=o=>async(t,i="GET",r)=>{try{if(Pb())return await Ob("partner_request",{path:t,method:i,body:r??null});const l={"Content-Type":"application/json"};o&&(l["X-Delight-Player"]=o);const c=await fetch(t,{method:i,credentials:"same-origin",cache:"no-store",headers:l,body:r===void 0?void 0:JSON.stringify(r)}),d=await c.json();if(!c.ok)throw Error(d.error||"The partner service is unavailable.");return d}catch(l){throw Error(zb(l))}},sS=ve.createContext(rS()),Xc=()=>ve.useContext(sS),Zi=o=>o instanceof Error?o.message:String(o),rp=(o,t)=>JSON.stringify(o)===JSON.stringify(t);function OC(o){const t=Xc(),i="delight.partner.profile.v1."+o,r=ve.useRef(!1),l=ve.useRef(null),c=ve.useRef(null),d=ve.useRef(void 0),h=ve.useRef(!1),p=ve.useRef(!1),v=ve.useRef(!1),g=ve.useRef(!1),[m,_]=ve.useState(null),[M,b]=ve.useState("Loading"),[A,S]=ve.useState(""),[x,z]=ve.useState(null),[D,O]=ve.useState(!1),B=ve.useRef(null),H=oe=>{B.current=oe;try{oe?localStorage.setItem(i,JSON.stringify(oe)):localStorage.removeItem(i)}catch{}},C=ve.useCallback(async function oe(){if(clearTimeout(d.current),!r.current||!l.current||!c.current||p.current||h.current)return;const W=c.current,ie=l.current;if(rp(W,ie.profile)){H(null),S(""),b("Saved privately");return}h.current=!0,b("Saving"),S("");let $=!1;try{const X=await t(Ac,"PUT",{expectedAccountId:o,expectedVersion:ie.version,profile:W});if(!r.current)return;l.current=X,z(X.publishedVersion),W===c.current?(c.current=X.profile,_(X.profile),H(null),b("Saved privately")):(H({base:X.version,profile:c.current}),$=!0)}catch(X){if(!r.current)return;let Y=Zi(X);try{const ee=await t(Ac);if(!r.current)return;ee.version!==ie.version&&(rp(ee.profile,W)?(l.current=ee,$=!0):(l.current=ee,p.current=!0,Y="Someone saved a newer version of this page. Choose which draft to keep."))}catch{}r.current&&!$&&(S(Y),b(p.current?"Conflict":"Save failed"))}finally{h.current=!1,r.current&&$&&(d.current=setTimeout(()=>void oe(),0))}},[i,t]),J=ve.useCallback(async()=>{if(!(h.current||v.current))try{const oe=await t(Ac);if(!r.current||h.current||v.current||l.current&&oe.version<l.current.version)return;if(!g.current)try{const $=localStorage.getItem(i);B.current=$?JSON.parse($):null}catch{}const W=B.current;l.current=oe,g.current=!0,z(oe.publishedVersion);const ie=(W==null?void 0:W.profile)??oe.profile;c.current=ie,_(ie),W&&!rp(ie,oe.profile)?(p.current=W.base!==oe.version,b(p.current?"Conflict":"Unsaved"),S(p.current?"Your recovered edits and the server draft have different versions.":""),p.current||(clearTimeout(d.current),d.current=setTimeout(()=>void C(),550))):(p.current=!1,H(null),S(""),b("Saved privately"))}catch(oe){r.current&&(S(Zi(oe)),b("Save failed"))}},[i,C,t]);ve.useEffect(()=>{r.current=!0,J();const oe=()=>{document.hidden||J()};return window.addEventListener("focus",oe),()=>{r.current=!1,clearTimeout(d.current),window.removeEventListener("focus",oe)}},[J]);function R(oe){var ie;if(!l.current||v.current)return;const W=((ie=B.current)==null?void 0:ie.base)??l.current.version;c.current=oe,_(oe),H({base:W,profile:oe}),clearTimeout(d.current),p.current||(b("Unsaved"),d.current=setTimeout(()=>void C(),650))}function N(oe){!l.current||!c.current||(p.current=!1,S(""),oe?(H({base:l.current.version,profile:c.current}),C()):(c.current=l.current.profile,_(c.current),H(null),b("Saved privately")))}async function he(oe){if(!(!l.current||h.current||v.current||p.current)){v.current=!0,O(!0),S("");try{if(await C(),!r.current||B.current||!l.current)return;const W=await t(Ac+"/"+oe,"POST",{expectedAccountId:o,expectedVersion:l.current.version});if(!r.current)return;l.current=W,c.current=W.profile,_(W.profile),z(W.publishedVersion),S(oe==="publish"?"Changes published.":"Page unpublished.")}catch(W){r.current&&S(Zi(W))}finally{v.current=!1,r.current&&O(!1)}}}return{profile:m,status:M,message:A,published:x,publishing:D,edit:R,publish:he,resolveConflict:N,retry:()=>g.current?C():J()}}const Cy={Client:bb,Website:gb,Mobile:Rb},Nc={x:50,y:50,zoom:1};function Sp({url:o,crop:t,alt:i}){if(!o)return null;const{x:r,y:l,zoom:c}=t??Nc;return T.jsx("img",{alt:i,src:o,style:{objectPosition:r+"% "+l+"%",transformOrigin:r+"% "+l+"%",transform:"scale("+c+")"}})}async function PC(o){if(!["image/png","image/jpeg","image/webp"].includes(o.type)||o.size>4*1024*1024)throw Error("Choose a PNG, JPEG or WebP image under 4 MiB.");const t=await createImageBitmap(o);try{if(t.width>4096||t.height>4096)throw Error("Choose an image up to 4096 pixels wide and tall.");const i=document.createElement("canvas");i.width=t.width,i.height=t.height,i.getContext("2d").drawImage(t,0,0);const r=i.toDataURL("image/png").split(",")[1];if(r.length>Math.ceil(4*1024*1024/3)*4)throw Error("Reduce the image dimensions so its PNG fits within 4 MiB.");return r}finally{t.close()}}function Dy({kind:o,crop:t,url:i,onFile:r,onCrop:l,onClear:c,busy:d}){const h=ve.useRef(null),[p,v]=ve.useState(!1),g=o==="cover"?"Cover":"Avatar";return T.jsxs("section",{className:"pp-art-control",children:[T.jsx("h3",{children:g}),T.jsxs("div",{className:"pp-upload "+o,children:[T.jsxs("button",{type:"button",onClick:()=>{var m;return(m=h.current)==null?void 0:m.click()},disabled:d,"aria-label":"Upload "+o,children:[T.jsx(Sp,{url:i,crop:t,alt:""}),T.jsx(xb,{size:17})]}),i&&T.jsxs(T.Fragment,{children:[T.jsx("button",{type:"button","aria-expanded":p,onClick:()=>v(!p),children:"Crop"}),T.jsx("button",{type:"button",title:"Remove "+o,"aria-label":"Remove "+o,onClick:c,children:T.jsx(dx,{size:15})})]})]}),T.jsx("input",{type:"file",hidden:!0,accept:"image/png,image/jpeg,image/webp",ref:h,onChange:m=>{var M;const _=(M=m.target.files)==null?void 0:M[0];_&&r(_),m.target.value=""}}),p&&i&&["x","y","zoom"].map(m=>T.jsxs("label",{className:"pp-slider",children:[m==="x"?"Horizontal":m==="y"?"Vertical":"Zoom",T.jsx("input",{type:"range","aria-label":g+" "+m,min:m==="zoom"?1:0,max:m==="zoom"?3:100,step:m==="zoom"?.05:1,value:t[m],onChange:_=>l({...t,[m]:Number(_.target.value)})})]},m))]})}function sp({item:o,load:t,compact:i=!1}){return T.jsx(gx,{cape:o,load:t,compact:i},o.id+o.revision)}function Ly(o){try{const t=new URL(o);return t.protocol==="https:"?t.href:void 0}catch{return}}function zC({accountId:o,onRequestPublic:t}){const i=Xc(),r=OC(o),l=r.profile,c=ve.useRef(l);c.current=l;const[d,h]=ve.useState([]),[p,v]=ve.useState(""),[g,m]=ve.useState(0),[_,M]=ve.useState({}),[b,A]=ve.useState(""),[S,x]=ve.useState(null),[z,D]=ve.useState("Client"),[O,B]=ve.useState(!1),[H,C]=ve.useState(!1),[J,R]=ve.useState(""),[N,he]=ve.useState("all"),[oe,W]=ve.useState(null),[ie,$]=ve.useState(!1),X=ve.useRef(null),Y=ve.useRef(!1),ee=ve.useRef(0);ve.useEffect(()=>(Y.current=!0,()=>{Y.current=!1,ee.current++}),[]),ve.useEffect(()=>{let k=!0;async function pe(){try{const be=await i("/v1/partner/library");k&&(h(be.items),v(""))}catch(be){k&&v(Zi(be))}}return pe(),window.addEventListener("focus",pe),()=>{k=!1,window.removeEventListener("focus",pe)}},[g,i]);const xe=ve.useMemo(()=>mx(async k=>{var be,He;const pe=await i(lo+"/"+encodeURIComponent(k));if(!((be=pe.live)!=null&&be.texture)||!((He=pe.live)!=null&&He.revision))throw Error("Approved artwork unavailable.");return{revision:pe.live.revision,texture:pe.live.texture}},"partner-live:"+o),[o,i]);ve.useEffect(()=>{let k=!0;for(const pe of[l==null?void 0:l.avatarId,l==null?void 0:l.coverId])pe&&!_[pe]&&i("/v1/partner/media/"+encodeURIComponent(pe)).then(be=>{k&&M(He=>({...He,[pe]:be.dataUrl}))}).catch(be=>{k&&A(Zi(be))});return()=>{k=!1}},[l==null?void 0:l.avatarId,l==null?void 0:l.coverId,g,_]);const fe=new Map(d.map(k=>[k.id,k])),re=oe&&(l!=null&&l.catalog.includes(oe))?fe.get(oe):void 0;function se(k){if(c.current){const pe={...c.current,...k};c.current=pe,r.edit(pe)}}async function Oe(k,pe){const be=++ee.current;x(k),A("");try{const He=await PC(pe);if(be!==ee.current)return;const Ae=await i("/v1/partner/media","POST",{expectedAccountId:o,kind:k,data:He});if(be!==ee.current||!Y.current)return;M(j=>({...j,[Ae.id]:Ae.dataUrl})),se({[k+"Id"]:Ae.id,[k+"Crop"]:Nc})}catch(He){be===ee.current&&A(Zi(He))}finally{be===ee.current&&x(null)}}function L(k,pe){if(!l)return;const be=l.catalog.indexOf(k);if(be<0||pe<0||pe>=l.catalog.length||pe===be)return;const He=[...l.catalog];He.splice(be,1),He.splice(pe,0,k),se({catalog:He})}function K(k){if(!l)return;const pe=l.catalog.filter(be=>be!==k);se({catalog:pe,featuredId:l.featuredId===k?pe[0]??null:l.featuredId})}if(!l)return T.jsxs("section",{className:"pp-editor",children:[T.jsx("h1",{children:"Partner page"}),T.jsx("p",{role:"status",children:r.message||"Loading your draft…"}),r.message&&T.jsx("button",{onClick:r.retry,children:"Retry"})]});const Te=[...new Set(d.map(k=>k.type))];return T.jsxs("section",{className:"pp-editor",children:[T.jsxs("header",{className:"partner-heading",children:[T.jsxs("div",{children:[T.jsx("h1",{children:"Partner page"}),T.jsx("small",{role:"status",children:r.status})]}),T.jsxs("div",{className:"pp-actions",children:[T.jsxs("button",{onClick:()=>B(!O),"aria-pressed":O,children:[O?T.jsx(fb,{size:15}):T.jsx(mb,{size:15})," ",O?"Back to editor":"Preview"]}),!O&&T.jsx("button",{className:"primary",disabled:r.publishing||r.status==="Saving"||r.status==="Conflict"||!!S,onClick:()=>void r.publish("publish"),children:r.publishing?"Working…":"Publish changes"})]})]}),r.message&&T.jsxs("div",{className:"pp-message",role:r.status==="Saved privately"?"status":"alert",children:[r.message,r.status==="Conflict"?T.jsxs(T.Fragment,{children:[T.jsx("button",{onClick:()=>r.resolveConflict(!1),children:"Load server draft"}),T.jsx("button",{onClick:()=>r.resolveConflict(!0),children:"Keep my edits"})]}):r.status==="Save failed"&&T.jsx("button",{onClick:r.retry,children:"Retry save"})]}),(b||p)&&T.jsxs("p",{role:"alert",className:"pp-message",children:[b||p," ",T.jsx("button",{onClick:()=>{A(""),m(k=>k+1)},children:"Retry"})]}),T.jsxs("div",{className:"pp-layout"+(O?" visitor":""),children:[!O&&T.jsxs("fieldset",{className:"pp-inspector",disabled:r.publishing,children:[T.jsx(Dy,{kind:"cover",crop:l.coverCrop??Nc,url:_[l.coverId??""],busy:!!S,onFile:k=>void Oe("cover",k),onClear:()=>se({coverId:null}),onCrop:k=>se({coverCrop:k})}),T.jsx(Dy,{kind:"avatar",crop:l.avatarCrop??Nc,url:_[l.avatarId??""],busy:!!S,onFile:k=>void Oe("avatar",k),onClear:()=>se({avatarId:null}),onCrop:k=>se({avatarCrop:k})}),S&&T.jsxs("small",{role:"status",children:["Uploading ",S,"…"]}),T.jsxs("label",{children:["Display name",T.jsx("input",{value:l.displayName,maxLength:48,onChange:k=>se({displayName:k.target.value})})]}),T.jsxs("label",{children:["Handle",T.jsx("input",{value:l.handle,maxLength:32,autoCapitalize:"none",spellCheck:!1,onChange:k=>se({handle:k.target.value})})]}),T.jsxs("label",{children:["Bio",T.jsx("textarea",{"aria-label":"Bio",rows:2,value:l.bio,maxLength:280,onChange:k=>se({bio:k.target.value})})]}),T.jsxs("label",{className:"pp-accent",children:["Accent",T.jsx("input",{type:"color",value:l.accent,onChange:k=>se({accent:k.target.value})})]}),T.jsxs("div",{className:"pp-social-editor",children:[T.jsx("h3",{children:"Social links"}),l.socials.map((k,pe)=>T.jsxs("div",{children:[T.jsx("input",{"aria-label":"Social label "+(pe+1),placeholder:"Label",value:k.label,maxLength:32,onChange:be=>se({socials:l.socials.map((He,Ae)=>Ae===pe?{...He,label:be.target.value}:He)})}),T.jsx("input",{"aria-label":"Social URL "+(pe+1),placeholder:"https://",type:"url",value:k.url,maxLength:300,onChange:be=>se({socials:l.socials.map((He,Ae)=>Ae===pe?{...He,url:be.target.value}:He)})}),T.jsx("button",{title:"Remove link","aria-label":"Remove social link "+(pe+1),onClick:()=>se({socials:l.socials.filter((be,He)=>He!==pe)}),children:T.jsx(dx,{size:14})})]},pe)),T.jsxs("button",{disabled:l.socials.length>=6,onClick:()=>se({socials:[...l.socials,{label:"",url:""}]}),children:[T.jsx(El,{size:14}),"Add link"]})]}),r.published!=null&&T.jsx("button",{onClick:()=>$(!0),children:"Unpublish page"})]}),T.jsxs("section",{className:"pp-preview","aria-label":"Page preview",children:[T.jsx("div",{className:"pp-modes",role:"group","aria-label":"Preview size",children:Object.keys(Cy).map(k=>{const pe=Cy[k];return T.jsxs("button",{"aria-pressed":z===k,onClick:()=>D(k),children:[T.jsx(pe,{size:14}),k]},k)})}),T.jsxs("div",{className:"pp-page","data-mode":z,style:{"--partner-accent":/^#[0-9a-f]{6}$/i.test(l.accent)?l.accent:"#aaa"},children:[T.jsx("div",{className:"pp-cover",children:T.jsx(Sp,{url:_[l.coverId??""],crop:l.coverCrop,alt:"Partner cover"})}),T.jsxs("header",{className:"pp-identity",children:[T.jsx("div",{className:"pp-avatar",children:_[l.avatarId??""]?T.jsx(Sp,{url:_[l.avatarId],crop:l.avatarCrop,alt:"Partner avatar"}):T.jsx(wc,{})}),T.jsxs("div",{children:[T.jsx("h2",{children:l.displayName||l.handle}),T.jsx("p",{children:l.bio}),T.jsx("div",{className:"pp-socials",children:l.socials.map((k,pe)=>Ly(k.url)&&T.jsxs("span",{title:k.url,children:[T.jsx(Eb,{size:13}),k.label||Ly(k.url)]},pe))})]})]}),T.jsxs("div",{className:"pp-catalog-head",children:[T.jsx("h3",{children:"Catalog"}),!O&&T.jsxs("button",{onClick:()=>{R(""),he("all"),C(!0)},children:[T.jsx(El,{size:15}),"Add cosmetic"]})]}),T.jsx("ul",{className:"pp-catalog",children:l.catalog.map((k,pe)=>{const be=fe.get(k);return T.jsxs("li",{draggable:!O,onDragStart:He=>{X.current=k,He.dataTransfer.effectAllowed="move"},onDragEnd:()=>{X.current=null},onDragOver:He=>{X.current&&He.preventDefault()},onDrop:He=>{He.preventDefault(),!O&&X.current&&L(X.current,pe),X.current=null},children:[T.jsxs("button",{className:"pp-select",disabled:!be,"aria-haspopup":"dialog",onClick:()=>W(k),children:[be&&T.jsx(sp,{item:be,load:xe}),T.jsx("span",{children:(be==null?void 0:be.name)||"Unavailable cosmetic"})]}),!O&&T.jsxs("div",{className:"pp-order",children:[T.jsx(_b,{"aria-hidden":"true",size:13}),T.jsx("button",{"aria-label":"Move "+((be==null?void 0:be.name)||"cosmetic")+" earlier",title:"Move earlier",disabled:pe===0,onClick:()=>L(k,pe-1),children:T.jsx(cb,{size:13})}),T.jsx("button",{"aria-label":"Move "+((be==null?void 0:be.name)||"cosmetic")+" later",title:"Move later",disabled:pe===l.catalog.length-1,onClick:()=>L(k,pe+1),children:T.jsx(ub,{size:13})}),T.jsx("button",{title:"Remove","aria-label":"Remove "+((be==null?void 0:be.name)||"cosmetic"),onClick:()=>K(k),children:T.jsx(Db,{size:13})})]})]},k)})}),!l.catalog.length&&T.jsx("p",{className:"partner-empty",children:O?"No cosmetics in this catalog yet.":"Your catalog is empty."})]})]})]}),H&&T.jsxs(Uc,{title:"Add cosmetic",wide:!0,onClose:()=>C(!1),children:[T.jsxs("div",{className:"pp-library-tools",children:[T.jsxs("label",{children:[T.jsx(nx,{size:15}),T.jsx("input",{"aria-label":"Search approved library",placeholder:"Search your approved library",value:J,onChange:k=>R(k.target.value)})]}),T.jsxs("select",{"aria-label":"Filter by type",value:N,onChange:k=>he(k.target.value),children:[T.jsx("option",{value:"all",children:"All types"}),Te.map(k=>T.jsx("option",{value:k,children:k==="cloak"?"Cloaks":k},k))]})]}),T.jsx("ul",{className:"pp-library",children:d.filter(k=>(N==="all"||k.type===N)&&k.name.toLowerCase().includes(J.trim().toLowerCase())).map(k=>{const pe=l.catalog.includes(k.id),be=k.availability==="public_catalog";return T.jsxs("li",{children:[T.jsx(sp,{item:k,load:xe,compact:!0}),T.jsxs("div",{children:[T.jsx("strong",{children:k.name}),T.jsx("small",{children:xp(k.availability)})]}),be?T.jsxs("button",{disabled:pe||l.catalog.length>=48,onClick:()=>se({catalog:[...l.catalog,k.id],featuredId:l.featuredId??k.id}),children:[pe?T.jsx(Ep,{size:14}):T.jsx(El,{size:14})," ",pe?"Added":"Add"]}):T.jsx("button",{onClick:()=>{C(!1),t(k.id)},children:"Request public availability"})]},k.id)})}),!d.some(k=>(N==="all"||k.type===N)&&k.name.toLowerCase().includes(J.trim().toLowerCase()))&&T.jsx("p",{className:"partner-empty",children:p||"No matching approved cosmetics."}),T.jsx("footer",{children:T.jsx("button",{onClick:()=>C(!1),children:"Done"})})]}),re&&T.jsxs(Uc,{title:re.name,onClose:()=>W(null),children:[T.jsx("div",{className:"pp-detail-art",children:T.jsx(sp,{item:re,load:xe})}),T.jsx("footer",{children:T.jsx("button",{onClick:()=>W(null),children:"Close preview"})})]}),ie&&T.jsxs(Uc,{title:"Unpublish this page?",onClose:()=>$(!1),children:[T.jsx("p",{children:"Players who already own your cosmetics keep them. New players will be able to find your page again when you publish."}),T.jsxs("footer",{children:[T.jsx("button",{onClick:()=>$(!1),children:"Cancel"}),T.jsx("button",{onClick:()=>{$(!1),r.publish("unpublish")},children:"Unpublish"})]})]})]})}function IC(o){const t=ve.useMemo(()=>rS(o.player),[o.player]);return T.jsx(sS.Provider,{value:t,children:T.jsx(BC,{...o},(o.accountId??"")+":"+(o.player??""))})}function BC({accountId:o,destination:t="Overview",web:i=!1}){const r=Xc(),[l,c]=ve.useState(null),[d,h]=ve.useState(""),p=ve.useRef(0),v=ve.useCallback(async()=>{var m;const g=++p.current;try{const _=await r("/v1/partner/session");if(_.accountId&&_.canOpenStudio&&_.role==="Partner"&&_.partnerSystemVersion===void 0)try{const M=await r("/v1/partner/profile");Number.isInteger(M.version)&&Array.isArray((m=M.profile)==null?void 0:m.catalog)&&(_.partnerSystemVersion=1)}catch{}if(g!==p.current)return;c(_),h("")}catch(_){g===p.current&&(c(null),h(Zi(_)))}},[r]);return ve.useEffect(()=>{v();const g=()=>{document.hidden||v()},m=()=>{c(null),h(""),v()};return window.addEventListener("focus",g),document.addEventListener("visibilitychange",g),window.addEventListener("delight:account-changed",m),()=>{++p.current,window.removeEventListener("focus",g),document.removeEventListener("visibilitychange",g),window.removeEventListener("delight:account-changed",m)}},[v]),!l||!l.canOpenStudio||l.role!=="Partner"||o&&l.accountId!==o?T.jsxs("main",{className:"partner-gate",children:[T.jsx("h1",{children:"Partner Studio"}),T.jsx("p",{role:"status",children:d||(l?"Partner access is required for this account.":"Connecting to Delight…")}),T.jsxs("button",{onClick:v,children:[T.jsx(Ab,{size:15}),"Retry"]})]}):T.jsx(FC,{session:l,destination:t,web:i},(l.accountId??"")+":"+l.uuid)}function FC({session:o,destination:t,web:i}){var j;const r=Xc(),[l,c]=ve.useState([]),[d,h]=ve.useState(t),[p,v]=ve.useState("all"),[g,m]=ve.useState(""),[_,M]=ve.useState(""),[b,A]=ve.useState(null),[S,x]=ve.useState(null),[z,D]=ve.useState(!1),[O,B]=ve.useState(!0),[H,C]=ve.useState(""),[J,R]=ve.useState(""),[N,he]=ve.useState(!1),oe=ve.useRef(0),W=ve.useRef(0),ie=ve.useRef(!1),$=ve.useRef(!0),X=ve.useRef("Overview"),Y=ve.useCallback((Re,Ue="GET",_e)=>r(Re,Ue,Ue==="GET"?void 0:{..._e,expectedAccountId:o.accountId}),[o.accountId,r]),ee=ve.useMemo(()=>jb(Re=>Y(lo+"/"+encodeURIComponent(Re)),"partner:"+(o.accountId??o.uuid)),[Y,o.uuid,o.accountId]),xe=ve.useCallback(async()=>{const Re=++oe.current;try{const Ue=await Y(lo);$.current&&Re===oe.current&&(c(Ue.items),C(""))}catch(Ue){$.current&&Re===oe.current&&C(Zi(Ue))}finally{$.current&&Re===oe.current&&B(!1)}},[Y]);ve.useEffect(()=>{$.current=!0,xe();const Re=()=>{document.hidden||xe()};return window.addEventListener("focus",Re),()=>{$.current=!1,++oe.current,++W.current,window.removeEventListener("focus",Re)}},[xe]);function fe(Re){++W.current,ie.current=!1,he(!1),h(Re),Re!=="Partner page"&&(X.current=Re),x(null),A(null),C(""),R("")}function re(){const Re="delight.partner.new."+(o.accountId??o.uuid);let Ue=crypto.randomUUID();try{Ue=localStorage.getItem(Re)||Ue,localStorage.setItem(Re,Ue)}catch{}C(""),R(""),x(null),A({id:Ue,initial:{...Bc(),requiresCode:!0,shopListed:!1},version:0,draftKey:"partner:"+(o.accountId??o.uuid)+":"+Ue+":0"})}async function se(Re,Ue=!1){if(ie.current)return;ie.current=!0;const _e=++W.current;he(!0),C(""),R("");try{const De=await Y(lo+"/"+encodeURIComponent(Re.id));if(_e!==W.current)return;if(Ue||De.status==="draft"){if(De.status==="pending")throw Error("This revision is in review.");const Ke=await RC("data:image/png;base64,"+De.texture,De.elytra?"data:image/png;base64,"+De.elytra:void 0),Be=new Image;if(Be.src=Ke.atlas,await Be.decode(),_e!==W.current)return;x(null),A({id:De.id,version:De.version,draftKey:"partner:"+(o.accountId??o.uuid)+":"+De.id+":"+De.version,initial:{...Bc(),...Ke,width:Be.naturalWidth,name:De.name,requiresCode:!0,shopListed:!1,featured:!1}})}else x(De),D(!1),A(null)}catch(De){_e===W.current&&C(Zi(De))}finally{_e===W.current&&(he(!1),ie.current=!1)}}async function Oe(Re,Ue){if(!b||!$.current)throw Error("Reopen your draft to continue.");const _e=await Up(Re),De=lo+"/"+b.id;if(!$.current)return;const Ke=await Y(De,"PUT",{expectedVersion:b.version,name:Re.name.trim(),texture:_e.cape.split(",")[1],elytra:_e.elytra.split(",")[1],requiresCode:!0,shopListed:!1,featured:!1});if($.current){A(Be=>(Be==null?void 0:Be.id)===Ke.id?{...Be,version:Ke.version}:Be);try{const Be="delight.partner.new."+(o.accountId??o.uuid);localStorage.getItem(Be)===Ke.id&&localStorage.removeItem(Be)}catch{}if(Ue)try{await Y(De+"/submit","POST",{expectedVersion:Ke.version,availability:Ue})}catch(Be){throw Error("Draft saved. Submission failed: "+Zi(Be))}$.current&&(fe("My cosmetics"),v("all"),m(""),R(Ue?"Cloak submitted for review.":"Draft saved."),await xe())}}const L=l.filter(Re=>!!Re.revision),K=L.find(Re=>Re.id===_)??L[0],Te=[...l].sort((Re,Ue)=>Ue.updatedAt-Re.updatedAt),k=d==="Overview"?Te.slice(0,6):Te.filter(Re=>(p==="all"||Re.status===p)&&Re.name.toLowerCase().includes(g.trim().toLowerCase())),pe=d==="Partner page",be=z&&(S!=null&&S.live)?S.live:S,He=()=>fe("Partner page"),Ae=()=>fe(X.current);return T.jsxs("div",{className:"partner-shell admin-workspaces"+(i?" web":""),children:[!i&&T.jsxs("header",{className:"partner-top","data-tauri-drag-region":!0,children:[T.jsx("img",{src:Nb,width:"22",height:"22",alt:""}),T.jsx("span",{children:"Partner Studio"})]}),!b&&T.jsxs(T.Fragment,{children:[T.jsxs("nav",{className:"partner-iconbar","aria-label":"Studio sections",children:[T.jsxs("button",{"aria-label":"Profile",title:"Profile","aria-pressed":pe,onClick:He,children:[T.jsx(wc,{size:20}),i&&"Profile"]}),T.jsxs("button",{"aria-label":"Cosmetics",title:"Cosmetics","aria-pressed":!pe,onClick:Ae,children:[T.jsx(ax,{size:20}),i&&"Cosmetics"]})]}),T.jsxs("aside",{className:"partner-rail",children:[T.jsx("div",{className:"partner-wordmark",children:pe?"Profile":"Cosmetics"}),T.jsx("nav",{"aria-label":"Partner workspace",children:(pe?[["Partner page",wc]]:[["Overview",vb],["My cosmetics",Mb],["Redemption codes",Sb]]).map(([Re,Ue])=>T.jsxs("button",{"aria-current":Re===d?"page":void 0,onClick:()=>fe(Re),children:[T.jsx(Ue,{size:16}),Re]},Re))}),T.jsxs("div",{className:"partner-account",children:[T.jsx(wc,{size:16}),o.name]})]})]}),T.jsxs("main",{className:b?"partner-main editing":"partner-main",children:[H&&T.jsxs("div",{className:"partner-message",role:"alert",children:[H,T.jsx("button",{onClick:xe,"aria-label":"Refresh",children:"Retry"})]}),J&&T.jsxs("div",{className:"partner-message",role:"status",children:[T.jsx(Ep,{size:15}),J]}),b?T.jsx(NC,{partner:{initial:b.initial,draftKey:b.draftKey,publicAvailability:!!o.accountId&&(o.partnerSystemVersion??0)>=1,onSave:Oe,onBack:()=>fe("My cosmetics")}},b.id):pe?o.accountId?T.jsx(zC,{accountId:o.accountId,onRequestPublic:Re=>{const Ue=l.find(_e=>_e.id===Re);fe("My cosmetics"),Ue?se(Ue,!0):C("Refresh your library to edit this cosmetic.")}}):T.jsxs("section",{children:[T.jsx("h1",{children:"Partner page"}),T.jsx("p",{children:"Link your Delight account to edit and publish your partner page."})]}):T.jsxs(T.Fragment,{children:[T.jsxs("header",{className:"partner-heading",children:[T.jsx("h1",{children:d}),d!=="Redemption codes"&&T.jsxs("button",{className:"primary",onClick:re,children:[T.jsx(El,{size:16}),"New cloak"]})]}),d==="Redemption codes"?K!=null&&K.revision?T.jsxs(T.Fragment,{children:[T.jsxs("label",{className:"partner-picker",children:["Approved cosmetic",T.jsx("select",{value:K.id,onChange:Re=>M(Re.target.value),children:L.map(Re=>T.jsx("option",{value:Re.id,children:Re.name},Re.id))})]}),T.jsx(Ib,{base:lo+"/"+K.id+"/codes",revision:K.revision,request:Y,showHeading:!1},K.id)]}):T.jsx("p",{className:"partner-empty",children:"Codes become available when a cloak is approved."}):T.jsxs(T.Fragment,{children:[d==="Overview"?T.jsxs(T.Fragment,{children:[T.jsx("h2",{children:"Recent cosmetics"}),T.jsxs("p",{className:"partner-count",children:[l.filter(Re=>Re.status==="pending").length," in review · ",l.filter(Re=>Re.status==="changes_requested"||Re.status==="rejected").length," with feedback"]})]}):T.jsxs("div",{className:"partner-controls",children:[T.jsxs("label",{className:"partner-search",children:[T.jsx(nx,{size:14}),T.jsx("input",{"aria-label":"Search cosmetics",placeholder:"Search cosmetics",value:g,onChange:Re=>m(Re.target.value)})]}),T.jsxs("select",{"aria-label":"Filter cosmetics",value:p,onChange:Re=>v(Re.target.value),children:[T.jsx("option",{value:"all",children:"All statuses"}),Object.keys(Sl).map(Re=>T.jsx("option",{value:Re,children:Sl[Re]},Re))]})]}),T.jsxs("div",{className:"partner-management"+(S?" selected":""),children:[T.jsx("section",{className:"partner-list","aria-label":"Cosmetic inventory",children:k.length?k.map(Re=>T.jsxs("button",{disabled:N,onClick:()=>se(Re),className:"partner-row","aria-pressed":(S==null?void 0:S.id)===Re.id,children:[T.jsx(gx,{cape:{id:Re.id,revision:String(Re.version)},load:ee,compact:!0},Re.version),T.jsxs("span",{className:"partner-name",children:[T.jsx("b",{children:Re.name}),T.jsx("small",{children:Re.feedback||"Cloak"})]}),T.jsx("span",{className:"partner-status",children:Sl[Re.status]}),T.jsx(hb,{size:14})]},Re.id)):T.jsx("p",{className:"partner-empty",children:O?"Loading cosmetics…":l.length?"No matching cosmetics.":"Create a cloak to start your first draft."})}),S&&be&&T.jsxs("aside",{className:"partner-inspection",children:[T.jsxs("header",{children:[T.jsx("h2",{children:S.name}),T.jsx("button",{title:"Close details","aria-label":"Close details",onClick:()=>x(null),children:T.jsx(Oy,{size:14})})]}),T.jsxs("p",{children:[Sl[S.status]," · ",xp(S.availability)]}),S.live&&T.jsxs("div",{className:"pp-modes",children:[T.jsx("button",{"aria-pressed":!z,onClick:()=>D(!1),children:"Working revision"}),T.jsx("button",{"aria-pressed":z,onClick:()=>D(!0),children:"Live approved"})]}),T.jsx(UC,{name:be.name,texture:be.texture,elytra:be.elytra}),S.live&&T.jsxs("small",{children:["Live availability · ",xp(S.live.availability)]}),S.feedback&&T.jsxs("div",{className:"partner-feedback",children:[T.jsx("h2",{children:"Reviewer feedback"}),T.jsx("p",{children:S.feedback})]}),T.jsxs("div",{className:"pp-actions",children:[S.status!=="pending"&&T.jsx("button",{className:"primary",disabled:N,onClick:()=>void se(S,!0),children:"Edit design"}),S.revision&&T.jsx("button",{onClick:()=>{M(S.id),fe("Redemption codes")},children:"Manage codes"})]}),!!((j=S.history)!=null&&j.length)&&T.jsxs("details",{className:"partner-history",children:[T.jsx("summary",{children:"Review history"}),S.history.map(Re=>T.jsxs("div",{children:[T.jsx("span",{children:Sl[Re.status]}),T.jsx("time",{children:new Date(Re.createdAt).toLocaleDateString()}),Re.feedback&&T.jsx("p",{children:Re.feedback})]},Re.version))]})]})]}),d==="Overview"&&Te.length>6&&T.jsx("button",{onClick:()=>fe("My cosmetics"),children:"View all cosmetics"})]})]})]})]})}JE.createRoot(document.getElementById("root")).render(T.jsx(IC,{}));
