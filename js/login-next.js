window.safeNext=function(def){var n=new URLSearchParams(location.search).get("next")||"";return /^\/[A-Za-z0-9_.\-\/]*(\?[\w=&.%@\-]*)?$/.test(n)&&n.indexOf("//")!==0?n:def};
