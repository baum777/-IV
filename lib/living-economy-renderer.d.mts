import type {VisualImpulse} from "./living-economy-playback.mjs";
import type {VisualDomain} from "./living-economy-evidence.mjs";
type Handle={finished:Promise<unknown>;cancel():void};
type Renderer={setEnvironment(env:{visible:boolean;reducedMotion:boolean;limit?:number}):void;submit(commands:readonly VisualImpulse[]):number;cancelDomain(domain:VisualDomain):void;clear():void;dispose():void;activeCount():number};
type Mode="REPLAY"|"CURRENT";
export function createMotionRenderer(start:(command:VisualImpulse)=>Handle|null,options?:{limit?:number;mode?:Mode}):Renderer;
export function startSvgHighlight(layer:SVGGElement,command:VisualImpulse):Handle|null;
export function bindSvgMotion(layer:SVGGElement,options?:{mode?:Mode;onVisibility?:(visible:boolean)=>void}):Omit<Renderer,"setEnvironment">;
