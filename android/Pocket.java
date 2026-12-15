package app.pocket.tavern;
import android.app.*;
import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.net.*;
import java.util.*;
import java.util.zip.*;

public class Pocket extends Activity {
    private WebView web;
    private TextView status;
    private FrameLayout root;
    private volatile java.lang.Process service;
    private volatile boolean ended;
    private ValueCallback<Uri[]> picker;
    private String origin;
    private volatile File bundle;
    private final Map<String,File> modules=new HashMap<>();
    private int dp(int n){return Math.round(getResources().getDisplayMetrics().density*n);}
    public void onCreate(Bundle b){
        super.onCreate(b);
        root=new FrameLayout(this);root.setBackgroundColor(0xff10132c);
        setContentView(root);
        getWindow().setDecorFitsSystemWindows(false);
        root.setOnApplyWindowInsetsListener((v,in)->{
            Insets p=in.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
            v.setPadding(p.left,p.top,p.right,p.bottom);return WindowInsets.CONSUMED;
        });
        web=new WebView(this);web.setBackgroundColor(0xff10132c);root.addView(web);
        status=new TextView(this);status.setGravity(Gravity.CENTER);status.setTextColor(0xffe8edff);status.setBackgroundColor(0xff10132c);status.setTextSize(18);
        status.setText("口袋酒馆\n\n正在整理书架…");root.addView(status);
        WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setAllowFileAccess(false);s.setAllowContentAccess(false);
        s.setSupportMultipleWindows(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        boolean debug=(getApplicationInfo().flags & 2)!=0;
        WebView.setWebContentsDebuggingEnabled(debug);
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
                if(r.isForMainFrame() && r.hasGesture() && r.getUrl().toString().equals("https://github.com/360478712scy-gif/Pocket-ST-Android/releases/latest")){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,r.getUrl()).addCategory(Intent.CATEGORY_BROWSABLE));}
                    catch(ActivityNotFoundException ex){Toast.makeText(Pocket.this,"请用浏览器打开 GitHub 下载页",Toast.LENGTH_SHORT).show();}
                    return true;
                }
                return r.isForMainFrame()&&!r.getUrl().toString().startsWith(origin+"/");}
            public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                String u=r.getUrl().toString();
                File resource=modules.get(Uri.decode(u));
                if(resource==null && u.matches("https://[a-z0-9-]+[.]jsdelivr[.]net/gh/MagicalAstrogy/MagVarUpdate(@[a-zA-Z0-9_.-]+)?/artifact/bundle[.]js"))resource=bundle;
                if(resource!=null){
                    try{return new WebResourceResponse(resource.getName().endsWith(".bin")?"application/octet-stream":resource.getName().endsWith(".css")?"text/css":"text/javascript","UTF-8",200,"OK",Collections.singletonMap("Access-Control-Allow-Origin","*"),new FileInputStream(resource));}catch(IOException ignored){}
                }
                if(u.startsWith("http://")&&!u.startsWith(origin+"/"))return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
                return null;
            }
            public void onPageFinished(WebView v,String url){if(url.startsWith(origin+"/"))showWhenReady(0);}
            public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame())retry();}
        });
        web.setWebChromeClient(new WebChromeClient(){
            public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(picker!=null)picker.onReceiveValue(null);picker=cb;
                Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,params.getMode()==FileChooserParams.MODE_OPEN_MULTIPLE);
                try{startActivityForResult(i,11);}catch(Exception e){picker.onReceiveValue(null);picker=null;}return true;
            }
            public boolean onConsoleMessage(ConsoleMessage m){if(debug)android.util.Log.i("PocketWeb",m.message().substring(0,Math.min(m.message().length(),260)));return true;}
        });
        new Thread(this::boot).start();
    }
    private void showWhenReady(int tries){
        if(ended)return;
        web.evaluateJavascript("document.body.classList.contains('pocketReady')",ok->{
            if(ended)return;
            if("true".equals(ok))status.setVisibility(View.GONE);
            else if(tries>=250)retry();
            else web.postDelayed(()->showWhenReady(tries+1),180);
        });
    }
    private void retry(){
        if(ended)return;
        status.setVisibility(View.VISIBLE);status.setText("酒馆启动失败\n请检查可用空间，点此重新打开");status.setOnClickListener(v->recreate());
    }
    private void install(File site)throws Exception{
        if(new File(site,".complete").exists())return;
        site.mkdirs();String base=site.getCanonicalPath()+"/";
        try(ZipInputStream input=new ZipInputStream(new BufferedInputStream(getAssets().open("site.zip"),131072))){
            byte[] buf=new byte[65536];int count=0;
            for(ZipEntry e;(e=input.getNextEntry())!=null;){
                File dest=new File(site,e.getName());
                if(!dest.getCanonicalPath().startsWith(base))throw new IOException();
                if(e.isDirectory())continue;
                dest.getParentFile().mkdirs();
                try(OutputStream out=new BufferedOutputStream(new FileOutputStream(dest),65536)){
                    int n;while((n=input.read(buf))>0)out.write(buf,0,n);
                }
                if(++count%800==0){final String msg="口袋酒馆\n\n首次打开，正在准备书架 "+Math.min(99,100*count/Integer.parseInt(getString(R.string.count)))+"%";runOnUiThread(()->status.setText(msg));}
            }
        }
        new File(site,".complete").createNewFile();
    }
    private File trustRoots() throws Exception {
        javax.net.ssl.TrustManagerFactory factory=javax.net.ssl.TrustManagerFactory.getInstance(javax.net.ssl.TrustManagerFactory.getDefaultAlgorithm());
        factory.init((java.security.KeyStore)null);
        File pem=new File(getCacheDir(),"android-roots.pem");
        try(PrintWriter writer=new PrintWriter(pem,"US-ASCII")){
            for(javax.net.ssl.TrustManager m:factory.getTrustManagers()){
                if(!(m instanceof javax.net.ssl.X509TrustManager))continue;
                for(java.security.cert.X509Certificate cert:((javax.net.ssl.X509TrustManager)m).getAcceptedIssuers()){
                    writer.println("-----BEGIN CERTIFICATE-----");
                    writer.print(android.util.Base64.encodeToString(cert.getEncoded(),android.util.Base64.DEFAULT));
                    writer.println("-----END CERTIFICATE-----");
                }
            }
            if(writer.checkError())throw new IOException("certificate write failed");
        }
        return pem;
    }
    // Old offline dependencies stay on the device. They are never part of an update.
    private void cachedModules(File home,File site) throws Exception {
        File cache=new File(home,"offline");cache.mkdirs();
        File[] old=home.listFiles(f->f.isDirectory() && f.getName().matches("st-b[0-9a-f]{10}") && !f.equals(site));
        org.json.JSONObject local=new org.json.JSONObject();
        File manifest=new File(cache,"index.json");
        if(manifest.exists())local=new org.json.JSONObject(new String(java.nio.file.Files.readAllBytes(manifest.toPath()),"UTF-8"));
        if(old!=null)for(File dir:old){
            File index=new File(dir,"public/modules.json");
            if(!index.exists() || !new File(dir,".complete").exists())continue;
            org.json.JSONObject paths=new org.json.JSONObject(new String(java.nio.file.Files.readAllBytes(index.toPath()),"UTF-8"));
            for(Iterator<String> it=paths.keys();it.hasNext();){
                String url=it.next(),filename=paths.getString(url);
                if(modules.containsKey(url)||!filename.matches("[0-9a-f]{12}[.](bin|js)"))continue;
                File source=new File(dir,"public/modules/"+filename),dest=new File(cache,filename);
                if(source.isFile()){
                    java.nio.file.Files.copy(source.toPath(),dest.toPath(),java.nio.file.StandardCopyOption.REPLACE_EXISTING);
                    local.put(url,filename);
                }
            }
        }
        if(old!=null && old.length>0){
            File tmp=new File(cache,"index.tmp");
            java.nio.file.Files.write(tmp.toPath(),local.toString().getBytes("UTF-8"));
            java.nio.file.Files.move(tmp.toPath(),manifest.toPath(),java.nio.file.StandardCopyOption.REPLACE_EXISTING);
        }
        for(Iterator<String> it=local.keys();it.hasNext();){
            String key=it.next();File f=new File(cache,local.getString(key));
            if(f.isFile())modules.putIfAbsent(key,f);
        }
    }
    // Only prune completed, replaceable runtime files. The library and offline cache are separate.
    private void prune(File root) {
        if(root.isDirectory()&&!java.nio.file.Files.isSymbolicLink(root.toPath())){
            File[] list=root.listFiles();
            if(list!=null) for(File f:list)prune(f);
        }
        root.delete();
    }
    private void boot(){
        try{
            File home=getFilesDir(),site=new File(home,"st-"+getString(R.string.build)),data=new File(home,"library");data.mkdirs();
            install(site);bundle=new File(site,"public/mvu.js");
            org.json.JSONObject paths=new org.json.JSONObject(new String(java.nio.file.Files.readAllBytes(new File(site,"public/modules.json").toPath()),"UTF-8"));
            for(Iterator<String> it=paths.keys();it.hasNext();){String key=it.next();modules.put(key,new File(site,"public/modules/"+paths.getString(key)));}
            boolean migrated=false;
            try{cachedModules(home,site);migrated=true;}catch(Exception ignored){}
            final boolean cleanup=migrated;
            if(ended)return;
            runOnUiThread(()->status.setText("口袋酒馆\n\n正在点亮灯火…"));
            SharedPreferences prefs=getSharedPreferences("server",MODE_PRIVATE);int port=prefs.getInt("port",0);
            try(ServerSocket sock=new ServerSocket(port,1,InetAddress.getByName("127.0.0.1"))){port=sock.getLocalPort();}
            catch(IOException e){try(ServerSocket sock=new ServerSocket(0,1,InetAddress.getByName("127.0.0.1"))){port=sock.getLocalPort();}}
            prefs.edit().putInt("port",port).apply();
            String token=UUID.randomUUID().toString(),lib=getApplicationInfo().nativeLibraryDir;
            origin="http://127.0.0.1:"+port;
            ProcessBuilder pb=new ProcessBuilder(lib+"/libnode.so","server.js","--port",Integer.toString(port),"--dataRoot",data.getPath());
            pb.directory(site);Map<String,String> env=pb.environment();
            env.put("NODE_EXTRA_CA_CERTS",trustRoots().getPath());env.put("POCKET_ANDROID","1");env.put("POCKET_TOKEN",token);env.put("LD_LIBRARY_PATH",lib);env.put("HOME",home.getPath());env.put("TMPDIR",getCacheDir().getPath());env.put("NODE_ENV","production");
            pb.redirectErrorStream(true);pb.redirectOutput(new File((getApplicationInfo().flags&2)!=0?getCacheDir()+"/startup.log":"/dev/null"));
            service=pb.start();
            if(ended){service.destroy();return;}
            for(int i=0;i<350&&!ended&&service.isAlive();i++){
                try{
                    HttpURLConnection c=(HttpURLConnection)new URL(origin+"/csrf-token").openConnection();
                    c.setConnectTimeout(200);c.setReadTimeout(700);c.setRequestProperty("Cookie","pocket="+token);
                    int code=c.getResponseCode();c.disconnect();
                    if(code==200){
                        runOnUiThread(()->{if(!ended)android.webkit.CookieManager.getInstance().setCookie(origin,"pocket="+token+"; Path=/; HttpOnly; SameSite=Strict",ok->{if(!ended)web.loadUrl(origin+"/");});});
                        if(cleanup){
                            File[] old=home.listFiles(f -> !f.equals(site) && f.getName().matches("st-b[0-9a-f]{10}") && new File(f,".complete").isFile() && !new File(f,"data").exists());
                            if(old!=null)for(File f:old)prune(f);
                        }
                        return;
                    }
                }catch(IOException ignored){} Thread.sleep(120);
            }
        }catch(Exception e){android.util.Log.e("Pocket","Startup",e);}
        runOnUiThread(this::retry);
    }
    protected void onActivityResult(int req,int result,Intent i){
        super.onActivityResult(req,result,i);
        if(req!=11 || picker==null)return;
        List<Uri> files=new ArrayList<>();
        if(result==RESULT_OK && i!=null){
            ClipData clips=i.getClipData();
            if(clips!=null){
                for(int n=0;n<clips.getItemCount();n++)files.add(clips.getItemAt(n).getUri());
            }else files.add(i.getData());
        }
        files.removeIf(u->u==null||!"content".equals(u.getScheme()));
        picker.onReceiveValue(files.isEmpty()?null:files.toArray(new Uri[0]));picker=null;
    }
    public void onBackPressed(){web.evaluateJavascript("window.pocketBack?.()===true",a->{if(!"true".equals(a))moveTaskToBack(true);});}
    protected void onDestroy(){ended=true;if(service!=null)service.destroy();web.destroy();super.onDestroy();}
}
