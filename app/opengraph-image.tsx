import { ImageResponse } from "next/og";
export const alt="THE FOURTH — Intelligence Made Matter.";
export const size={width:1200,height:630};
export const contentType="image/png";
export default function Image(){
 return new ImageResponse(<div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",background:"#090909",color:"#f4f4f4",padding:65}}>
 <div style={{display:"flex",fontSize:48,fontWeight:700}}>THE FOURTH</div>
 <div style={{display:"flex",fontSize:20,letterSpacing:8,color:"#aaa",marginBottom:35}}>THE FOURTH / PUBLIC OBSERVATORY</div>
 <div style={{display:"flex",fontSize:60,fontWeight:600}}>Intelligence Made Matter.</div>
 <div style={{display:"flex",fontSize:60,color:"#a3a3a3"}}>Four minds. One evolving economy.</div>
 <div style={{display:"flex",fontSize:22,color:"#bdbdbd",marginTop:42}}>Four independent agents. One evolving economic ecosystem.</div></div>,size);
}
