import { NextRequest,NextResponse } from "next/server";
import { jwtVerify } from "jose";
export async function middleware(req:NextRequest){
 const token=req.cookies.get("jcloud_session")?.value;
 if(!token)return NextResponse.redirect(new URL("/login",req.url));
 const secret=process.env.SESSION_SECRET;
 if(!secret||secret.length<32)return NextResponse.redirect(new URL("/login",req.url));
 try{await jwtVerify(token,new TextEncoder().encode(secret));return NextResponse.next();}
 catch{return NextResponse.redirect(new URL("/login",req.url));}
}
export const config={matcher:["/dashboard/:path*","/databases/:path*","/sql-editor/:path*","/projects/:path*","/backups/:path*","/usage/:path*","/settings/:path*"]};
