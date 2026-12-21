document.getElementById('open').onclick=()=>chrome.tabs.create({url:chrome.runtime.getURL('index.html')});
document.getElementById('capture').onclick=async()=>{
  try{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!tab?.url || !/^https?:\/\//i.test(tab.url)){
      document.getElementById('message').textContent='Open a web page to save it.';
      return;
    }
    await chrome.storage.local.set({pendingCapture:{url:tab.url,title:tab.title||tab.url}});
    await chrome.tabs.create({url:chrome.runtime.getURL('index.html?capture=1')});
    window.close();
  }catch{
    document.getElementById('message').textContent='Could not capture this page.';
  }
};
