package app.pocket.tavern;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

// Non-exported. Only the system installer receives a temporary read grant.
public final class UpdateFile extends ContentProvider {
    static final String MIME="application/vnd.android.package-archive";
    static final Uri URI=Uri.parse("content://app.pocket.tavern.update/Pocket-ST-arm64.apk");
    static File apk(Context ctx){return new File(ctx.getCacheDir(),"verified-update.apk");}
    public boolean onCreate(){return true;}
    public String getType(Uri uri){return URI.equals(uri)?MIME:null;}
    public ParcelFileDescriptor openFile(Uri uri,String mode)throws FileNotFoundException{
        if(!URI.equals(uri)||!"r".equals(mode))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(apk(getContext()),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    public Cursor query(Uri u,String[] projection,String selection,String[] args,String sort){
        if(!URI.equals(u))return null;
        MatrixCursor c=new MatrixCursor(projection!=null?projection:new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE});
        MatrixCursor.RowBuilder r=c.newRow();
        for(String column:c.getColumnNames()){
            if(OpenableColumns.DISPLAY_NAME.equals(column))r.add(u.getLastPathSegment());
            else if(OpenableColumns.SIZE.equals(column))r.add(apk(getContext()).length());
            else r.add(null);
        }
        return c;
    }
    public Uri insert(Uri u,ContentValues v){throw new UnsupportedOperationException();}
    public int delete(Uri u,String s,String[] a){throw new UnsupportedOperationException();}
    public int update(Uri u,ContentValues v,String s,String[] a){throw new UnsupportedOperationException();}
}
