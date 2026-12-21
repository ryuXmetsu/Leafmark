const extensionAPI = globalThis.browser || globalThis.chrome;
document.getElementById('open').onclick=()=>extensionAPI.tabs.create({url:extensionAPI.runtime.getURL('index.html')});
document.getElementById('capture').onclick=async()=>{
  try{
    const [tab]=await extensionAPI.tabs.query({active:true,currentWindow:true});
    if(!tab?.url || !/^https?:\/\//i.test(tab.url)){
      document.getElementById('message').textContent='Open a web page to save it.';
      return;
    }
    await extensionAPI.storage.local.set({pendingCapture:{url:tab.url,title:tab.title||tab.url}});
    await extensionAPI.tabs.create({url:extensionAPI.runtime.getURL('index.html?capture=1')});
    window.close();
  }catch{
    document.getElementById('message').textContent='Could not capture this page.';
  }
};
