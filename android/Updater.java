package app.pocket.tavern;

import android.app.*;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.provider.Settings;
import android.widget.*;
import java.io.*;
import java.net.*;
import java.security.MessageDigest;
import java.util.*;
import org.json.*;

/** No JavaScript bridge, no user data or API credentials in update requests. */
final class Updater {
    static final int PERMISSION=48;
    private static final String REPO="360478712scy-gif/Pocket-ST-Android";
    private static final String RELEASES="https://github.com/"+REPO+"/releases/";
    private static final String API="https://api.github.com/repos/"+REPO+"/releases/latest";
    private static final String APK="Pocket-ST-arm64.apk";
    private final Activity activity;
    private boolean started,checking,manual,downloading;
    private volatile boolean closed,cancel;
    private volatile HttpURLConnection connection;
    private AlertDialog dialog;
    private Release pending;

    Updater(Activity host){activity=host;}
    void close(){
        closed=true;
        if(dialog!=null)dialog.dismiss();
        interrupt();
    }
    private void interrupt(){
        cancel=true;
        HttpURLConnection c=connection;
        if(c!=null)new Thread(c::disconnect).start();
    }
    private void ui(Runnable r){
        activity.runOnUiThread(()->{if(!closed&&!activity.isFinishing())r.run();});
    }
    private void toast(String text){Toast.makeText(activity,text,Toast.LENGTH_SHORT).show();}
    private AlertDialog.Builder panel(String title){
        return new AlertDialog.Builder(activity,android.R.style.Theme_Material_Dialog_Alert).setTitle(title);
    }
    private void fallback(String message){
        dialog=panel("更新未完成").setMessage(message+"\n原应用和存档不受影响。")
            .setNegativeButton("稍后再说",null).setPositiveButton("打开发布页",(d,i)->{
                try{activity.startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(RELEASES+"latest")).addCategory(Intent.CATEGORY_BROWSABLE));}
                catch(ActivityNotFoundException ex){toast("没有找到浏览器");}
            }).show();
    }
    private PackageInfo installed() throws Exception {
        return activity.getPackageManager().getPackageInfo(activity.getPackageName(),PackageManager.GET_SIGNING_CERTIFICATES);
    }
    static int compare(String a,String b) throws IOException {
        String pattern="[0-9]{1,6}[.][0-9]{1,6}[.][0-9]{1,6}";
        if(!a.matches(pattern)||!b.matches(pattern))throw new IOException();
        String[] x=a.split("[.]"),y=b.split("[.]");
        for(int i=0;i<3;i++){
            int result=Integer.compare(Integer.parseInt(x[i]),Integer.parseInt(y[i]));
            if(result!=0)return result;
        }
        return 0;
    }
    private static final class Release {
        final String version,notes,url,digest;
        final long bytes;
        Release(JSONObject j,String tag)throws Exception{
            version=tag.substring(1);
            String body=j.optString("body","").replace("**","").trim();
            notes=body.substring(0,Math.min(1200,body.length()));
            url=RELEASES+"download/"+tag+"/"+APK;
            JSONArray assets=j.getJSONArray("assets");
            JSONObject found=null;
            for(int i=0;i<assets.length();i++){
                JSONObject a=assets.getJSONObject(i);
                if(APK.equals(a.optString("name"))&&url.equals(a.optString("browser_download_url"))
                    &&"uploaded".equals(a.optString("state")))found=a;
            }
            if(found==null)throw new IOException();
            bytes=found.getLong("size");
            digest=found.getString("digest");
            if(bytes<=0 || bytes>512L*1024*1024 || !digest.matches("sha256:[0-9a-f]{64}"))throw new IOException();
        }
    }
    private InputStream open(String url)throws Exception{
        URL target=new URL(url);
        for(int i=0;i<5;i++){
            if(closed||cancel||!"https".equals(target.getProtocol())||target.getUserInfo()!=null||
                (target.getPort()!=-1&&target.getPort()!=443)||
                !Arrays.asList("api.github.com","github.com","release-assets.githubusercontent.com","objects.githubusercontent.com").contains(target.getHost()))throw new IOException();
            HttpURLConnection c=(HttpURLConnection)target.openConnection();
            connection=c;
            c.setUseCaches(false);c.setInstanceFollowRedirects(false);
            c.setConnectTimeout(10000);c.setReadTimeout(25000);
            c.setRequestProperty("User-Agent","Pocket-ST-Android");
            c.setRequestProperty("Accept-Encoding","identity");
            int status=c.getResponseCode();
            if(status==200)return c.getInputStream();
            if(status!=301&&status!=302&&status!=303&&status!=307&&status!=308)throw new IOException();
            target=new URL(target,c.getHeaderField("Location"));
            c.disconnect();
        }
        throw new IOException();
    }
    private void disconnect(){
        HttpURLConnection c=connection;
        if(c!=null)c.disconnect();
        connection=null;
    }
    private Release latest()throws Exception{
        try(InputStream in=open(API); ByteArrayOutputStream data=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192];int n;
            while((n=in.read(buf))!=-1){
                if(data.size()+n>1024*1024)throw new IOException();
                data.write(buf,0,n);
            }
            JSONObject j=new JSONObject(data.toString("UTF-8"));
            String tag=j.getString("tag_name");
            if(!tag.startsWith("v")||j.getBoolean("draft")||j.getBoolean("prerelease"))throw new IOException();
            return compare(tag.substring(1),installed().versionName)>0?new Release(j,tag):null;
        }finally{disconnect();}
    }
    void start(){
        if(started)return;
        started=true;
        check(false);
    }
    void check(boolean tapped){
        if(closed||downloading||pending!=null)return;
        if(tapped){manual=true;toast("正在检查更新…");}
        if(checking)return;
        checking=true;cancel=false;
        new Thread(()->{
            try{
                File previous=UpdateFile.apk(activity);
                if(previous.isFile() && previous.lastModified() < activity.getPackageManager().getPackageInfo(activity.getPackageName(),0).lastUpdateTime)
                    previous.delete();
                Release r=latest();
                ui(()->{
                    checking=false;boolean requested=manual;manual=false;
                    if(r==null){if(requested)toast("已经是最新版本");return;}
                    String headline=String.format(Locale.CHINA,"安装包 %.1f MB · 保留书架和存档",r.bytes/1048576.0);
                    dialog=panel("发现新版  "+r.version).setMessage(headline+"\n\n"+r.notes)
                        .setPositiveButton("立即更新",(d,i)->download(r)).setNegativeButton("稍后再说",null).show();
                });
            }catch(Exception ex){ui(()->{
                checking=false;
                if(manual)fallback("无法获取新版信息，请检查 GitHub 连接后重试。");
                manual=false;
            });}
        },"Pocket-check").start();
    }
    private void verify(File apk, Release r)throws Exception{
        PackageInfo old=installed();
        PackageInfo next=activity.getPackageManager().getPackageArchiveInfo(apk.getPath(),PackageManager.GET_SIGNING_CERTIFICATES);
        if(next==null||!old.packageName.equals(next.packageName)||!r.version.equals(next.versionName)
            ||next.getLongVersionCode()<=old.getLongVersionCode()
            ||next.signingInfo==null||old.signingInfo==null
            ||!Arrays.equals(old.signingInfo.getApkContentsSigners(),next.signingInfo.getApkContentsSigners()))
            throw new IOException();
    }
    private void download(Release r){
        if(downloading||closed)return;
        downloading=true;cancel=false;
        ProgressBar bar=new ProgressBar(activity,null,android.R.attr.progressBarStyleHorizontal);
        bar.setMax(100);bar.setPadding(44,22,44,22);
        AlertDialog progress=panel("正在下载  0%").setView(bar)
            .setCancelable(false).setNegativeButton("取消",(d,i)->interrupt()).show();
        dialog=progress;
        new Thread(()->{
            File tmp=new File(activity.getCacheDir(),"pending-update.apk");
            String failure=null;
            try{
                if(activity.getCacheDir().getUsableSpace()<r.bytes*2)throw new IOException("space");
                MessageDigest hash=MessageDigest.getInstance("SHA-256");
                long total=0;int previous=0;
                try(InputStream in=open(r.url);FileOutputStream out=new FileOutputStream(tmp)){
                    byte[] buf=new byte[65536];int n;
                    while((n=in.read(buf))!=-1){
                        total+=n;
                        if(cancel||closed||total>r.bytes)throw new IOException();
                        out.write(buf,0,n);hash.update(buf,0,n);
                        int pct=(int)(total*100/r.bytes);
                        if(pct>previous){
                            previous=pct;
                            ui(()->{bar.setProgress(pct);progress.setTitle(pct==100?"正在核验安装包":"正在下载  "+pct+"%");});
                        }
                    }
                }
                StringBuilder sha=new StringBuilder("sha256:");
                for(byte b:hash.digest())sha.append(String.format(Locale.ROOT,"%02x",b&255));
                if(total!=r.bytes||!r.digest.contentEquals(sha))throw new IOException();
                verify(tmp,r);
                if(cancel||closed||!tmp.renameTo(UpdateFile.apk(activity)))throw new IOException();
            }catch(Exception ex){
                failure="space".equals(ex.getMessage())?"手机可用空间不足。":"下载中断或安装包未通过校验，请重试。";
            }finally{disconnect();tmp.delete();}
            final String error=failure;
            ui(()->{
                downloading=false;progress.dismiss();
                if(cancel)return;
                if(error!=null){fallback(error);return;}
                pending=r;
                if(activity.getPackageManager().canRequestPackageInstalls()){afterPermission();return;}
                dialog=panel("允许安装更新").setMessage("请在系统设置中允许「口袋酒馆」安装应用，返回后确认更新。")
                    .setCancelable(false).setNegativeButton("稍后再说",(d,i)->pending=null)
                    .setPositiveButton("去设置",(d,i)->{
                        try{activity.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                            Uri.parse("package:"+activity.getPackageName())),PERMISSION);}
                        catch(RuntimeException e){pending=null;fallback("无法打开安装权限设置。");}
                    }).show();
            });
        },"Pocket-download").start();
    }
    void afterPermission(){
        if(pending==null)return;
        pending=null;
        if(!activity.getPackageManager().canRequestPackageInstalls()){toast("未开启安装权限，已取消更新");return;}
        try{
            Intent install=new Intent(Intent.ACTION_VIEW).setDataAndType(UpdateFile.URI,UpdateFile.MIME)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            activity.startActivity(install);
        }catch(RuntimeException e){fallback("无法打开系统安装界面。");}
    }
}
