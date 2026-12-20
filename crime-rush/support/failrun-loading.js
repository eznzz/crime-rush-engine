/* Compatibility entrypoint: delegate to the canonical loading module. */
(()=>{if(window.FailrunLoading)return;const script=document.createElement('script');script.src=new URL('../modules/loading/loading.js?v=single1',document.currentScript.src).href;script.async=false;document.head.append(script);})();
