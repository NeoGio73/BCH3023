// Drawer 9: the engine. A guided walk: you choose when to walk and where to look, and the path is fixed. Each round has its own script (round1.js, round2.js).

import * as THREE from 'three';
import { createWorld, TIERS, COLD, OFFICE, EXAM, BAY, zone } from './world.js';
import { Morgue } from './sound.js';
import { JOINTS } from './chem9.js';
import { round1 } from './round1.js';
import { round2 } from './round2.js';
import { round3 } from './round3.js';
import { round4 } from './round4.js';
import { CREDIT, myCode, normalizeUser, progress } from './credit.js';

const $ = id => document.getElementById( id ), clamp = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp, ease = k => k * k * ( 3 - 2 * k ), V3 = ( x = 0, y = 0, z = 0 ) => new THREE.Vector3( x, y, z );
const dev = location.hash.startsWith( '#dev' );
let W; try { W = createWorld( $( 'view' ) ); } catch ( e ) { $( 'play' ).textContent = 'This browser can’t run the game'; $( 'info' ).textContent = 'Drawer 9 needs WebGL 2. Try a current version of Chrome, Edge, Firefox or Safari.'; throw e; }
const cam = W.camera, snd = new Morgue(), torch = W.torch;

// ---------------------------------------------------------------- state

const opt = { lights: false, calm: matchMedia( '(prefers-reduced-motion: reduce)' ).matches, mute: false }, soft = () => opt.lights;
// the path you are on. A round lays down one leg at a time: down the hall, through a door, along the drawers
const HALL_IN = [ [ - 4, 5.24 ], [ - 1.2, 5.22 ], [ 0.25, 5.20 ], [ 0.90, 5.02 ], [ 1.05, 4.55 ], [ 1.09, 3.95 ], [ 1.24, 3.24 ], [ 1.85, 2.82 ], [ 2.9, 2.80 ], [ 4.4, 2.78 ], [ 6.4, 2.70 ], [ 8.05, 2.35 ] ]; let curve, LEN;
function route( pts ) { curve = new THREE.CatmullRomCurve3( pts.map( ( [ x, z ] ) => V3( x, 0, z ) ), false, 'centripetal' ); curve.arcLengthDivisions = 600; LEN = curve.getLength(); P.s = P.goal = P.back = P.v = 0; P.stand = null; at( 0, P.base ); }
const at = ( s, v = V3() ) => curve.getPointAt( clamp( s / LEN, 0, 1 ), v ), sOf = ( x, z ) => { let b = 0, d = 1e9; const v = V3(); for ( let i = 0; i <= 600; i ++ ) { at( i / 600 * LEN, v ); const q = Math.hypot( v.x - x, v.z - z ); if ( q < d ) { d = q; b = i / 600 * LEN; } } return b; };
const P = { s: 0, yaw: - Math.PI / 2, pitch: 0, goal: 0, v: 0, phase: 0, lastTouch: - 9, off: V3(), base: V3(), stand: null, back: 0 };
const G = { t: 0, playing: false, paused: false, asking: false, guide: null, guideRate: 0, fear: 0, scare: 0, torch: 1, torchNow: 1, misses: 0, worn: 1, zoom: 1, min: 602, black: 1, blackTo: 1, ended: false, ticking: false, tickT: 0, tickN: 0, wind: 0, fan: 1, fanV: 9, breathT: 1, heartT: 1, puff: null, title: true, shake: 0, act: null, round: 1, key: null, keyed: null, keyK: 0, held: true, throb: 0, ring: null };

// ---------------------------------------------------------------- waits and tweens on the game's own clock

let hold_ = false; Object.defineProperty( G, 'hold', { get: () => hold_, set( v ) { hold_ = v; if ( v ) setWalk( false ); refresh(); } } ); // while something is happening, you can look but not walk
let jobs = [];
const wait = s => new Promise( r => jobs.push( { left: s, done: r } ) ), tween = ( s, fn ) => new Promise( r => jobs.push( { left: s, all: s, fn, done: r } ) ), until = test => new Promise( r => jobs.push( { test, done: r } ) );
function runJobs( dt ) { const now = jobs; jobs = []; for ( const j of now ) { if ( j.test ) { if ( j.test( dt ) ) j.done(); else jobs.push( j ); continue; } j.left -= dt; j.fn?.( ease( clamp( 1 - j.left / j.all, 0, 1 ) ), clamp( 1 - j.left / j.all, 0, 1 ) ); if ( j.left <= 0 ) j.done(); else jobs.push( j ); } }

let capT = 0;
const say = ( text, s = 4.2 ) => { if ( ! text ) { capT = 0; $( 'caption' ).classList.remove( 'on' ); return; } $( 'caption' ).textContent = text; $( 'caption' ).classList.add( 'on' ); capT = s; }, goal = t => { $( 'goal' ).textContent = t || ''; };
const clock = m => { G.min = m; const h = Math.floor( m / 60 ) % 24; $( 'time' ).textContent = `${ h % 12 || 12 }:${ String( m % 60 ).padStart( 2, '0' ) } ${ h < 12 ? 'p.m.' : 'a.m.' }`; W.setClock( h, m % 60, 0 ); }; // minutes after noon
const wide = () => stage.clientWidth > 700 && stage.clientWidth > stage.clientHeight;

// ---------------------------------------------------------------- walking, standing, using

function walkTo( s, hint ) { P.goal = s; P.back = Math.min( s, P.s ) === s ? P.s : Math.max( 0, P.s - 2.2 ); goal( hint ); refresh(); return until( () => Math.abs( P.s - s ) < 0.03 ).then( () => { setWalk( false ); goal( '' ); refresh(); } ); }
// step off the path to stand beside something, and back again
function stand( x, z, s = 1.3 ) { const a = P.base.clone(), b = V3( x, 0, z ); P.stand = { p: a.clone() }; return tween( s, k => { P.stand.p.lerpVectors( a, b, k ); P.phase += 0; } ); }
function unstand( s = 1.1 ) { const a = P.base.clone(), b = V3(); return tween( s, k => { P.stand.p.lerpVectors( a, at( P.s, b ), k ); } ).then( () => { P.stand = null; } ); }
function act( label, hint ) { setWalk( false ); goal( hint || '' ); const b = $( 'act' ); b.textContent = label; b.hidden = false; refresh(); if ( ! matchMedia( '(pointer: coarse)' ).matches ) b.focus( { preventScroll: true } ); return new Promise( r => { G.act = () => { G.act = null; b.hidden = true; goal( '' ); refresh(); $( 'view' ).focus( { preventScroll: true } ); r(); }; } ); }
$( 'act' ).onclick = () => G.act?.();
// something to say: two yellow buttons, and either one is fine
function choose( ...labels ) { setWalk( false ); goal( '' ); $( 'act' ).hidden = true; const box = $( 'choices' ); box.replaceChildren(); box.hidden = false; refresh(); return new Promise( r => { const done = i => { G.pick = null; box.hidden = true; refresh(); $( 'view' ).focus( { preventScroll: true } ); r( i ); }; labels.forEach( ( t, i ) => { const b = document.createElement( 'button' ); b.textContent = t; b.onclick = () => done( i ); box.append( b ); } ); G.pick = i => i < labels.length && done( i ); if ( ! matchMedia( '(pointer: coarse)' ).matches ) box.firstChild.focus( { preventScroll: true } ); } ); }
// a voice on the telephone. The caption carries the words, so nothing is lost with the sound off
async function line( id, words ) { const s = snd.voice( id ) || 0.9 + words.length * 0.062; say( `“${ words }”`, s + 0.9 ); await wait( s + 0.35 ); }
const look = ( p, rate = 0 ) => { G.guide = p ? V3( p.x ?? p[ 0 ], p.y ?? p[ 1 ], p.z ?? p[ 2 ] ) : null; G.guideRate = rate; };
// while a question is open, keep its subject in view beside the card
function hold( p, aside = 0.5, drop = 0.42 ) { const v = V3( ...p ), d = v.clone().sub( cam.position ), n = Math.hypot( d.x, d.z ), r = V3( - d.z / n, 0, d.x / n ); if ( wide() ) v.addScaledVector( r, aside * n * 0.62 ); else v.y -= drop * n; G.guide = v; G.guideRate = 0; }

// ---------------------------------------------------------------- the panel: a note, the joints, or a question

function open( head, text, { hint, note, slip } = {} ) { $( 'slip' ).hidden = ! slip; $( 'slip' ).innerHTML = slip || ''; $( 'meter' ).hidden = true; setWalk( false ); G.asking = true; goal( '' ); refresh(); $( 'ask' ).className = note ? 'note' : ''; $( 'askHead' ).textContent = head; $( 'askText' ).textContent = text; $( 'askText' ).className = note ? 'hand' : ''; $( 'say' ).hidden = $( 'go' ).hidden = true; $( 'hint' ).hidden = ! hint; $( 'hint' ).open = false; $( 'hintText' ).textContent = hint || ''; $( 'opts' ).className = ''; $( 'opts' ).replaceChildren(); $( 'ask' ).hidden = false; $( 'ask' ).scrollTop = 0; }
function shut() { G.guide = null; $( 'ask' ).hidden = true; G.asking = false; refresh(); $( 'view' ).focus( { preventScroll: true } ); }
const next = ( label = 'Continue' ) => new Promise( r => { $( 'go' ).textContent = label; $( 'go' ).hidden = false; $( 'ask' ).scrollTop = 9999; $( 'go' ).focus( { preventScroll: true } ); $( 'go' ).onclick = () => { shut(); r(); }; } );
async function read( head, lines, text, label ) { open( head, text, { slip: lines.map( t => `<span>${ t }</span>` ).join( '' ) } ); await next( label ); }
async function note( head, text, label ) { open( head, text, { note: true } ); await next( label ); }

function ask( q ) {

	open( q.head, q.q, q ); const box = $( 'opts' );
	return new Promise( done => q.options.forEach( ( o, i ) => {

		const b = document.createElement( 'button' ); b.id = `opt${ i + 1 }`; b.textContent = o.t; box.append( b );
		b.onclick = async () => {

			if ( b.disabled ) return; const all = [ ...box.children ];
			if ( o.ok ) { all.forEach( x => { x.disabled = true; } ); b.classList.add( 'yes' ); snd.play( 'check', { wet: 0.1 } ); $( 'say' ).textContent = o.ok; if ( o.show ) $( 'say' ).insertAdjacentHTML( 'beforeend', o.show ); $( 'say' ).className = 'yes'; $( 'say' ).hidden = false; await next(); done(); return; }
			G.misses ++; b.disabled = true; b.classList.add( 'no' ); $( 'say' ).textContent = o.no; $( 'say' ).className = ''; $( 'say' ).hidden = false; $( 'ask' ).scrollTop = 9999; worse();

		};

	} ) );

}
// a wrong answer costs the building something
function worse() { G.worn = Math.max( 0.52, G.worn * 0.86 ); if ( G.t - ( G.groanT ?? - 9 ) > 6 ) { G.groanT = G.t; snd.play( 'groan', { g: 2, wet: 0.7, pan: Math.random() - 0.5 } ); } snd.play( 'tube_on', { p: V3( clamp( P.base.x + 0.6, 1.35, 8.25 ), 2.6, 2.35 ), g: - 5 } ); let k0 = 0; tween( 1.6, ( _, k ) => { k0 = k; G.sag = Math.sin( k * Math.PI ) * ( soft() ? 0.25 : 0.62 ); } ).then( () => { G.sag = 0; } ); G.scare = Math.max( G.scare, 0.35 ); }

// feel three joints, in any order
function joints( onTouch ) {

	open( 'Drawer 3: check her joints', 'Press gently on each one. The order you pick doesn’t matter.' ); const box = $( 'opts' ); box.className = 'joints'; let left = JOINTS.length;
	return new Promise( done => JOINTS.forEach( ( j, i ) => { const b = document.createElement( 'button' ), r = document.createElement( 'b' ); b.id = `opt${ i + 1 }`; b.append( j.name, r ); box.append( b ); b.onclick = async () => { if ( b.disabled || G.busy ) return; G.busy = true; b.disabled = true; await onTouch( j.id ); r.textContent = j.r; b.classList.add( 'yes' ); G.busy = false; if ( -- left === 0 ) { await next(); done(); } }; } ) );

}
async function meter( name, value ) { $( 'spec' ).hidden = true; $( 'mRead' ).hidden = false; $( 'mWhat' ).textContent = 'Potassium meter'; $( 'mName' ).textContent = name; $( 'mVal' ).textContent = '–.–'; $( 'meter' ).hidden = false; snd.play( 'beep', { wet: 0.12 } ); await wait( 0.7 ); let last = - 1; await tween( 2.0, k => { const n = value * Math.min( 1, k * 1.02 ); $( 'mVal' ).textContent = n.toFixed( 1 ); const q = Math.floor( k * 9 ); if ( q !== last ) { last = q; snd.play( 'count', { wet: 0.06 } ); } } ); $( 'mVal' ).textContent = value.toFixed( 1 ); snd.play( 'beep', { wet: 0.12 } ); snd.play( 'beep', { wet: 0.12, delay: 0.14 } ); }

// the analyzer's visible spectrum: the control trace is already there, and the sample is swept across it
async function trace( name, what, svg, fn ) {

	$( 'mRead' ).hidden = true; $( 'spec' ).hidden = false; $( 'mWhat' ).textContent = what; $( 'mName' ).textContent = name; $( 'spec' ).innerHTML = svg; $( 'meter' ).hidden = false;
	const line = $( 'spec' ).querySelector( '.line' ), pins = [ ...$( 'spec' ).querySelectorAll( '.pin, .big' ) ], len = line?.getTotalLength?.() || 0;
	pins.forEach( e => { e.style.opacity = 0; } ); if ( len ) { line.style.strokeDasharray = len; line.style.strokeDashoffset = len; }
	snd.play( 'beep', { wet: 0.12 } ); let last = - 1;
	await tween( 2.2, k => { if ( len ) line.style.strokeDashoffset = len * ( 1 - k ); const q = Math.floor( k * 9 ); if ( q !== last ) { last = q; snd.play( 'count', { wet: 0.06 } ); } } );
	if ( len ) line.style.strokeDashoffset = 0; await wait( 0.3 ); pins.forEach( e => { e.style.opacity = 1; } ); snd.play( 'beep', { wet: 0.12 } ); snd.play( 'beep', { wet: 0.12, delay: 0.14 } ); fn?.();

}

// the hand-held mass spectrometer: a swab goes in, and two peaks come up
async function sniff( name, svg ) { $( 'mRead' ).hidden = true; $( 'spec' ).hidden = false; $( 'mWhat' ).textContent = 'Hand-held mass spectrometer'; $( 'mName' ).textContent = name; $( 'spec' ).innerHTML = svg; $( 'meter' ).hidden = false; snd.play( 'beep', { wet: 0.12 } ); const peaks = [ ...$( 'spec' ).querySelectorAll( '[data-h]' ) ], tags = [ ...$( 'spec' ).querySelectorAll( '[data-tag]' ) ]; tags.forEach( t => { t.style.opacity = 0; } ); let last = - 1; await tween( 2.4, k => { peaks.forEach( p => { const h = p.dataset.h * Math.min( 1, k * 1.05 ), y0 = + p.dataset.y; p.setAttribute( 'height', h ); p.setAttribute( 'y', y0 - h ); } ); const q = Math.floor( k * 9 ); if ( q !== last ) { last = q; snd.play( 'count', { wet: 0.06 } ); } } ); tags.forEach( t => { t.style.opacity = 1; } ); snd.play( 'beep', { wet: 0.12 } ); snd.play( 'beep', { wet: 0.12, delay: 0.14 } ); }

// ---------------------------------------------------------------- the lights: on a wind-up timer

const tube = i => W.TUBES[ i ], TIMER = V3( 2.10, 1.334, 3.955 ), lampAt = i => V3( [ 1.35, 3.65, 5.95, 8.25 ][ i ], 2.6, 2.35 );
async function windTimer( minutes ) { snd.play( 'wind', { p: TIMER, wet: 0.3 } ); await tween( 1.02, k => { G.wind = minutes * k; } ); G.windEnd = G.min + minutes; G.ticking = true; G.tickT = 0.3; await wait( 0.30 ); for ( let i = 0; i < 4; i ++ ) { snd.play( 'tube_on', { p: lampAt( i ), take: i + 1 } ); tube( i ).level = 0.35; await wait( 0.10 ); tube( i ).level = 0.08; await wait( 0.14 ); tube( i ).level = 1; await wait( 0.30 ); } G.room = 1; }
// it runs down: the ticking stops, and then the tubes go, one at a time
async function runOut( order, gap = 0.62 ) { clock( G.windEnd ); G.ticking = false; snd.play( 'ding', { p: TIMER, wet: 0.8, fall: 0.7 } ); await wait( 1.5 ); let n = 0; for ( const i of order ) { tube( i ).level = soft() ? 0.5 : 0; snd.play( 'light_off', { p: lampAt( i ), take: ++ n, wet: 0.8, fall: 0.8 } ); await wait( gap ); } G.room = soft() ? 0.5 : 0; }

// ---------------------------------------------------------------- input

const keys = {}, stage = $( 'stage' ); let walk = false, drag = null;
function setWalk( on ) { walk = on && ! G.asking && ! G.act && ! G.pick && ! hold_; $( 'walk' ).setAttribute( 'aria-pressed', walk ); $( 'walk' ).textContent = walk ? 'Stop' : 'Walk'; }
function refresh() { $( 'walk' ).disabled = G.asking || G.ended || !! G.act || ! $( 'choices' ).hidden || G.hold || Math.abs( P.goal - P.s ) < 0.03; }
$( 'walk' ).onclick = () => setWalk( ! walk ); $( 'menu' ).onclick = () => pause( true ); $( 'resume' ).onclick = () => pause( false );
stage.addEventListener( 'pointerdown', e => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, far: 0 }; stage.setPointerCapture( e.pointerId ); } );
stage.addEventListener( 'pointermove', e => { if ( ! drag || drag.id !== e.pointerId || G.paused ) return; const k = 1.9 / Math.min( stage.clientWidth, stage.clientHeight * 1.4 ), dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.far += Math.abs( dx ) + Math.abs( dy ); if ( drag.far > 6 && ! G.title ) { P.yaw += dx * k; P.pitch = clamp( P.pitch + dy * k, - 1.2, 1.1 ); P.lastTouch = G.t; } drag.x = e.clientX; drag.y = e.clientY; } );
stage.addEventListener( 'pointerup', () => { if ( drag && drag.far < 6 && G.act && ! G.paused ) G.act(); drag = null; } ); stage.addEventListener( 'pointercancel', () => { drag = null; } );
addEventListener( 'keydown', e => {

	if ( ! G.playing || e.target.id === 'user' ) return; if ( e.code === 'Escape' ) { pause( ! G.paused ); return; } if ( G.paused ) return;
	if ( G.asking && /^Digit[1-4]$/.test( e.code ) ) { $( 'opt' + e.code[ 5 ] )?.click(); return; }
	if ( e.code === 'KeyE' && ! e.repeat && G.act ) { G.act(); return; }
	if ( G.pick && /^Digit[1-2]$/.test( e.code ) ) { G.pick( e.code[ 5 ] - 1 ); return; }
	if ( [ 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight' ].includes( e.code ) && ! G.asking ) e.preventDefault(); keys[ e.code ] = true;

} );
addEventListener( 'keyup', e => { keys[ e.code ] = false; } ); addEventListener( 'blur', () => { for ( const k in keys ) keys[ k ] = false; } );
document.addEventListener( 'visibilitychange', () => { if ( document.hidden && G.playing && ! G.ended && ! dev ) pause( true ); } );
function pause( on ) { if ( ! G.playing || G.ended ) return; G.paused = on; $( 'pause' ).hidden = ! on; if ( on ) showTier(); setWalk( false ); snd.level( on || opt.mute ? 0 : 1, 0.06 ); snd.hold( on ); if ( on ) $( 'resume' ).focus(); else $( 'view' ).focus( { preventScroll: true } ); }

function applyOptions() { for ( const [ k, ids ] of [ [ 'lights', [ 'oLights', 'pLights' ] ], [ 'calm', [ 'oCalm', 'pCalm' ] ], [ 'mute', [ 'pMute' ] ] ] ) ids.forEach( i => { $( i ).checked = opt[ k ]; } ); W.soft = opt.lights ? 5 : 1; W.post.last.uniforms.uGrain.value = opt.calm ? 0.35 : 1; W.post.last.uniforms.uLens.value = opt.calm ? 0.4 : 1; W.post.haze.uniforms.uMist.value = opt.lights ? 0.5 : 1; }
for ( const [ id, k ] of [ [ 'oLights', 'lights' ], [ 'pLights', 'lights' ], [ 'oCalm', 'calm' ], [ 'pCalm', 'calm' ], [ 'pMute', 'mute' ] ] ) $( id ).addEventListener( 'change', e => { opt[ k ] = e.target.checked; applyOptions(); } );

// ---------------------------------------------------------------- one step of the world

const eu = new THREE.Euler( 0, 0, 0, 'YXZ' ), nz = t => Math.sin( t * 1.7 ) * 0.5 + Math.sin( t * 2.9 + 1.3 ) * 0.3 + Math.sin( t * 5.3 + 4.1 ) * 0.2, tmp = V3(), tmp2 = V3(), dir = V3(), fwd = V3(), aimQ = new THREE.Quaternion();
let expo = 1, probeT = 0;
// how far away the thing in the middle of the picture is. The flashlight is turned down for close work, so it never burns out a face of paper or cloth
const BOX = { cold: [ 0.3, 9.4, 0.1, 4.0, 2.85 ], hall: [ - 9, 9.6, 4.2, 6.2, 2.6 ], office: [ OFFICE.x0, OFFICE.x1, OFFICE.z0, OFFICE.z1, OFFICE.h ], exam: [ EXAM.x0, EXAM.x1, EXAM.z0, EXAM.z1, EXAM.h ], bay: [ BAY.x0, BAY.x1 + 0.1, BAY.z0, BAY.z1, BAY.h ] }, FLAT = { office: [ 0.77, - 7.78, - 6.22, 8.54, 9.3 ], exam: [ 0.95, 3.58, 7.3, 8.84, 9.5 ] };
function reach() { const p = cam.position, d = fwd, r = zone( p ), b = BOX[ r ], h = ( a, v, lo, hi ) => v > 1e-4 ? ( hi - a ) / v : v < - 1e-4 ? ( lo - a ) / v : 1e3; let q = Math.min( h( p.x, d.x, b[ 0 ], b[ 1 ] ), h( p.y, d.y, 0, b[ 4 ] ), h( p.z, d.z, b[ 2 ], b[ 3 ] ) );
	const lid = ( y, x0, x1, z0, z1 ) => { const t = ( y - p.y ) / ( d.y || - 1e-4 ); if ( t > 0 && t < q ) { const x = p.x + d.x * t, z = p.z + d.z * t; if ( x > x0 && x < x1 && z > z0 && z < z1 ) q = t; } }; if ( FLAT[ r ] ) lid( ...FLAT[ r ] );
	if ( r === 'cold' ) for ( const w of W.drawers ) if ( w?.tray && w.out > 0.1 ) { const g = w.tray.g.position; lid( 0.98, g.x - 0.5, g.x + 0.5, - 1, g.z + 1.1 ); } return q; }

function tick( dt ) {

	G.t += dt; W.shared.uTime.value += dt; runJobs( dt ); if ( capT > 0 && ( capT -= dt ) <= 0 ) $( 'caption' ).classList.remove( 'on' );

	// walking
	const f = keys.KeyW || keys.ArrowUp || walk, bk = keys.KeyS || keys.ArrowDown, can = G.playing && ! G.asking && ! G.hold && ! G.ended && ! G.act && ! P.stand; const to = P.goal - P.s, sg = Math.sign( to ); let v = 0;
	if ( can && f && Math.abs( to ) > 0.01 ) v = sg * Math.min( 1.65 * ( G.pace || 1 ), Math.abs( to ) * 3.4 + 0.12 ); else if ( can && bk && Math.abs( P.s - P.back ) > 0.02 && sg ) v = - sg * 1.0;
	P.v += ( v - P.v ) * Math.min( 1, dt * 7 ); if ( Math.abs( P.v ) < 0.012 ) P.v = 0; const s0 = P.s; P.s = clamp( P.s + P.v * dt, 0, LEN ); if ( sg && Math.sign( P.goal - P.s ) !== sg ) P.s = P.goal; const moved = Math.abs( P.s - s0 );
	const b0 = V3().copy( P.base ); if ( P.stand ) P.base.copy( P.stand.p ); else at( P.s, P.base ); const real = P.stand ? Math.hypot( P.base.x - b0.x, P.base.z - b0.z ) : moved; const p0 = Math.floor( P.phase / Math.PI ); P.phase += Math.min( real, 0.2 ) * 4.3; if ( Math.floor( P.phase / Math.PI ) !== p0 && G.playing && ! G.title ) snd.step( clamp( Math.abs( real / Math.max( dt, 0.001 ) ) / 1.5, 0.3, 1 ) );
	if ( moved > 0 && ! P.stand ) refresh();

	// looking
	const turn = ( keys.ArrowLeft || keys.KeyA ? 1 : 0 ) - ( keys.ArrowRight || keys.KeyD ? 1 : 0 ); if ( turn && ! G.asking ) { P.yaw += turn * dt * 1.4; P.lastTouch = G.t; }
	const idle = ! drag && G.t - P.lastTouch > ( G.asking ? 0.2 : 1.3 ), toward = ( y, q, r ) => { const k = 1 - Math.exp( - dt * r ); P.yaw += Math.atan2( Math.sin( y - P.yaw ), Math.cos( y - P.yaw ) ) * k; P.pitch += ( q - P.pitch ) * k; };
	if ( G.snapEye && G.guide ) { G.snapEye = false; G.snapAim = true; tmp.copy( G.guide ).sub( V3( P.base.x + P.off.x, 1.62 + P.off.y, P.base.z + P.off.z ) ); P.yaw = Math.atan2( - tmp.x, - tmp.z ); P.pitch = Math.atan2( tmp.y, Math.hypot( tmp.x, tmp.z ) ); }
	if ( G.guide && ( idle || G.guideRate > 4 ) ) { tmp.copy( G.guide ).sub( cam.position ); toward( Math.atan2( - tmp.x, - tmp.z ), Math.atan2( tmp.y, Math.hypot( tmp.x, tmp.z ) ), G.guideRate || 2.6 ); }
	else if ( moved > 0 && idle ) { at( P.s + sg * 0.9, tmp ).sub( P.base ); if ( tmp.lengthSq() > 0.02 ) toward( Math.atan2( - tmp.x, - tmp.z ), - 0.07, 2.2 ); }

	// fear drives your breath, your hands and the edges of the picture
	const here = zone( P.base ), cold = here === 'cold', dark = cold ? 1 - ( G.room || 0 ) * 0.8 : here === 'office' ? 0.08 : here === 'exam' ? 0.75 - 0.4 * W.lamps.bench.now : here === 'bay' ? 0.30 - 0.22 * W.lamps.bay.now : 0.35, want = ! G.playing || G.ended ? 0 : clamp( dark * 0.45 + G.scare, 0, 1 ); G.scare = Math.max( 0, G.scare - dt * 0.12 ); G.fear += ( want - G.fear ) * ( 1 - Math.exp( - dt * ( want > G.fear ? 2.4 : 0.5 ) ) ); G.shake = Math.max( 0, G.shake - dt * 1.3 );
	const calm = opt.calm ? 0 : 1, m = clamp( Math.abs( P.stand ? real / Math.max( dt, 0.001 ) : P.v ) / 1.6, 0, 1 ), t = G.t, tr = calm * ( G.fear * 0.0022 + G.shake ** 2 * 0.026 );
	cam.position.set( P.base.x + calm * Math.sin( P.phase ) * 0.018 * m, 1.62 + P.off.y + calm * ( Math.abs( Math.sin( P.phase ) ) * 0.030 * m + nz( t * 0.4 ) * 0.006 ), P.base.z ).add( tmp2.set( P.off.x, 0, P.off.z ) );
	eu.set( P.pitch + calm * nz( t * 0.37 ) * 0.008 + tr * ( Math.sin( t * 31 ) + Math.sin( t * 43.7 + 1 ) ), P.yaw + calm * nz( t * 0.29 + 9 ) * 0.010 + tr * ( Math.sin( t * 27.3 + 2 ) + Math.sin( t * 39.1 ) ), calm * ( nz( t * 0.23 + 3 ) * 0.008 + Math.sin( P.phase ) * 0.006 * m ) ); cam.quaternion.setFromEuler( eu );
	const fv = THREE.MathUtils.radToDeg( 2 * Math.atan( Math.tan( THREE.MathUtils.degToRad( W.baseFov ) / 2 ) / ( G.zoomNow = lerp( G.zoomNow || 1, G.zoom, 1 - Math.exp( - dt * 1.8 ) ) ) ) ); if ( Math.abs( fv - cam.fov ) > 0.01 ) { cam.fov = fv; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();

	// the flashlight trails your eyes a little, and dims itself for close work
	fwd.set( 0, 0, - 1 ).applyQuaternion( cam.quaternion ); if ( G.snapAim ) { aimQ.copy( cam.quaternion ); G.snapAim = false; } aimQ.slerp( cam.quaternion, 1 - Math.exp( - dt * 9 ) ); const d = reach(), near = clamp( 1.2 + 2.9 * d * d, 2.6, 62 );
	G.torchNow += ( ( G.held ? G.torch : 0 ) - G.torchNow ) * ( 1 - Math.exp( - dt * 24 ) ); G.near = lerp( G.near ?? near, near, 1 - Math.exp( - dt * 5 ) );
	// only one light throws real shadows: the flashlight in your hand, or the lamp you are working under. They trade places in a blink
	if ( G.key !== G.keyed ) { G.keyK = Math.max( 0, G.keyK - dt * 7 ); if ( G.keyK === 0 ) G.keyed = G.key; } else G.keyK = Math.min( 1, G.keyK + dt * 5 );
	const K = G.keyed && W[ G.keyed ]; W.key = G.keyed === 'office' ? G.keyK : 0; W.key2 = G.keyed === 'exam' ? G.keyK : 0; torch.color.set( K ? G.keyed === 'office' ? 0xffb76a : 0xffe6c0 : 0xfff1dc ); torch.angle = K ? 1.18 : 0.42;
	if ( K ) { torch.intensity = ( G.keyed === 'office' ? 3.4 * W.lamps.desk.now : 6.2 * W.lamps.bench.now ) * G.keyK; torch.position.copy( K.LB ); torch.target.position.copy( K.LB ).add( K.axis ); W.bounce = 0; }
	else { const by = G.key ? G.keyK : 1; torch.intensity = by * G.near * G.torchNow * lerp( 1, 0.5, ( G.room || 0 ) * ( cold ? 1 : 0 ) ) * ( 1 - calm * 0.06 * ( 0.5 + 0.5 * nz( t * 2.3 ) ) );
		torch.position.copy( cam.position ).add( tmp.set( 0.16, - 0.19 - calm * Math.abs( Math.sin( P.phase ) ) * 0.012 * m, - 0.02 ).applyQuaternion( cam.quaternion ) ); torch.target.position.copy( cam.position ).add( dir.set( 0, 0, - 1 ).applyQuaternion( aimQ ).multiplyScalar( clamp( d, 0.9, 5 ) ) ); if ( G.beam ) torch.target.position.copy( G.beam ); if ( G.rest ) { torch.position.copy( G.rest.p ); torch.target.position.copy( G.rest.t ); } W.bounce = by * G.torchNow * clamp( G.near / 26, 0.16, 1 ); }
	torch.target.updateMatrixWorld();

	// tubes. The one in the hall has a bad ballast: slow dips, never a strobe
	const bad = tube( 5 ); bad.flick = opt.calm ? 0.7 : 0.55 + 0.45 * clamp( nz( t * 1.1 ) * 1.6 + 0.5, 0, 1 ); const worn = G.worn * ( 1 - ( G.sag || 0 ) ); for ( let i = 0; i < 4; i ++ ) tube( i ).flick = worn * ( G.weak ? [ 0.90, 0.58, 0.24, 0.09 + 0.07 * nz( t * 1.3 ) ][ i ] : 1 ) * ( opt.calm ? 1 : 0.985 + 0.015 * nz( t * 3.1 + i * 4 ) );
	W.light( dt ); if ( ( probeT -= dt ) < 0 ) { probeT = 0.12; W.probe(); }
	const lit = cold ? ( tube( 0 ).now + tube( 1 ).now + tube( 2 ).now + tube( 3 ).now ) / 4 * worn : here === 'office' ? 0.62 * W.lamps.desk.now : here === 'exam' ? 0.10 + 0.46 * W.lamps.bench.now + 0.5 * W.lamps.ceil.now : here === 'bay' ? 0.16 + 0.42 * W.lamps.bay.now : 0.55; expo += ( lerp( 1.72, 1.02, lit ) * ( opt.lights ? 1.25 : 1 ) - expo ) * ( 1 - Math.exp( - dt * 1.1 ) ); W.post.last.uniforms.uExp.value = expo; W.post.last.uniforms.uFear.value = G.fear * calm; W.post.last.uniforms.uThrob.value = calm * G.throb * Math.max( 0, Math.sin( t * 4.4 ) ) ** 3 * ( 0.75 + 0.25 * nz( t * 0.7 ) );
	// a telephone's light blinks with its bell
	W.lamps.ring.level = G.ring && ( t - G.ring.t0 ) % G.ring.every < G.ring.on ? 0.55 + 0.45 * Math.sin( t * 26 ) : 0;
	G.black += ( G.blackTo - G.black ) * ( 1 - Math.exp( - dt * ( G.blackRate || 5 ) ) ); $( 'black' ).style.opacity = G.black < 0.004 ? 0 : G.black.toFixed( 3 ); W.post.haze.uniforms.uSpill.value = W.door || 0;

	// the timer, the fans, the tray that swings
	if ( G.windEnd ) G.wind += ( Math.max( 0, G.windEnd - G.min ) - G.wind ) * ( 1 - Math.exp( - dt * 2.5 ) ); if ( G.ticking ) { if ( ( G.tickT -= dt ) < 0 ) { G.tickT = 0.5; G.tickN ++; if ( snd.ctx && cold ) snd.play( G.tickN % 2 ? 'tock' : 'tick', { p: TIMER, wet: 0.35, fall: 0.6, bus: snd.bed } ); } } W.knob.rotation.z = - G.wind / 60 * Math.PI * 2;
	G.fanV += ( G.fan * 9 - G.fanV ) * ( 1 - Math.exp( - dt * ( G.fan ? 1 : 0.9 ) ) ); for ( const q of W.fans ) q.rotation.z -= G.fanV * dt;
	if ( G.live ) G.live( dt );

	// your breath, in the cold
	const len = lerp( 3.9, 1.6, G.fear ); if ( G.playing && ! G.ended && ( G.breathT -= dt ) < 0 ) { G.breathT = len; if ( snd.ctx && ( G.fear > 0.10 || cold || here === 'bay' ) ) snd.breath( Math.max( G.fear, 0.05 ), len ); if ( cold || here === 'bay' || W.door > 0.4 && P.base.x > - 0.4 ) G.puff = { t: - len * 0.45, p: null }; }
	const br = W.post.haze.uniforms.uBreath.value; if ( G.puff ) { const q = G.puff; q.t += dt; if ( q.t > 0 ) { q.p ||= cam.position.clone().addScaledVector( fwd, 0.36 ).add( V3( 0, - 0.12, 0 ) ), q.d ||= fwd.clone(); q.p.addScaledVector( q.d, dt * 0.34 * Math.exp( - q.t * 1.5 ) ); q.p.y += dt * 0.05; br.set( q.p.x, q.p.y, q.p.z, ( q.k || 0.30 ) * Math.min( 1, q.t * 5 ) * Math.exp( - q.t * 1.5 ) ); if ( q.t > 3 ) { G.puff = null; br.w = 0; } } } else br.w = 0;

	// sound that follows you
	snd.listen( cam.position, fwd, here, W.door || 0, W.examDoor || 0, W.farDoor || 0 );
	if ( snd.ctx && G.playing && ! G.title ) { // the refrigeration is a low hum through the wall, and it opens up as the door does

		const q = cold ? 1 : here === 'bay' ? 0.30 * ( W.farDoor || 0 ) : clamp( 1 - Math.abs( 1.05 - P.base.x ) / 9, 0.12, 1 ) * lerp( 0.42, 0.85, W.door || 0 ) * ( here === 'hall' ? 1 : 0.45 ), on = G.fan && ! G.ended;
		snd.to( snd.fridge, on ? 0.115 * q : 0, G.fan ? 0.4 : 0.10 ); snd.to( snd.muffle.frequency, cold ? 16000 : 230 + 4200 * ( W.door || 0 ) ** 1.5, 0.25 ); snd.to( snd.air, G.ended ? 0 : cold ? 0.05 : here === 'bay' ? 0 : here === 'hall' ? 0.22 : 0.10, 0.8 ); snd.to( snd.night, G.ended || ! snd.buf.night_loop ? 0 : here === 'bay' ? 0.30 : cold ? 0.055 * ( W.farDoor || 0 ) : 0, 0.9 ); snd.to( snd.heater, G.ended || here === 'cold' || here === 'exam' ? 0 : here === 'office' ? 0.34 : 0.10 * clamp( 1 - ( P.base.x + 7 ) / 5, 0, 1 ), 0.5 ); snd.to( snd.machine, G.ended || here !== 'exam' && ! ( here === 'hall' && W.examDoor > 0.2 ) ? 0 : here === 'exam' ? 0.30 : 0.05, 0.5 );
		snd.to( snd.buzz, G.ended ? 0 : 0.10 * bad.now * bad.flick / ( 1 + ( ( P.base.x + 2.6 ) / 1.7 ) ** 2 + ( cold ? 30 : 0 ) ), 0.08 );
		if ( G.fear > 0.32 && ( G.heartT -= dt ) < 0 && ! G.ended ) { G.heartT = lerp( 1.05, 0.55, G.fear ); snd.heart( ( G.fear - 0.22 ) * 1.1 ); }

	}

}

// ---------------------------------------------------------------- quality: start sensibly, measure, step down if the device is slow

const ORDER = [ 'low', 'medium', 'high', 'ultra' ]; let tier = matchMedia( '(pointer: coarse)' ).matches ? 'medium' : 'high', auto = true, slow = 0, fps = 60, sample = null;
const draw = () => W.render(), fit = () => { const r = stage.getBoundingClientRect(); if ( r.width > 8 && r.height > 8 ) { W.resize( r.width, r.height, tier ); G.zoomNow = G.zoom; draw(); } }; new ResizeObserver( fit ).observe( stage );
const setTier = k => { tier = k; slow = - 2; fit(); showTier(); };
function showTier( note_ ) { for ( const id of [ 'tiers', 'tiersP' ] ) for ( const b of $( id ).children ) { b.setAttribute( 'aria-pressed', b.dataset.t === ( auto ? 'auto' : tier ) ); b.classList.toggle( 'now', auto && b.dataset.t === tier ); } const [ w, h ] = W.size; for ( const id of [ 'gfx', 'gfxP' ] ) $( id ).textContent = `WebGL 2 · ${ TIERS[ tier ].label } · ${ w } × ${ h } · ${ note_ || `${ Math.round( fps ) } fps measured` }`; }
for ( const id of [ 'tiers', 'tiersP' ] ) for ( const k of [ 'auto', 'ultra', 'high', 'medium', 'low' ] ) { const b = document.createElement( 'button' ); b.type = 'button'; b.dataset.t = k; b.textContent = k === 'auto' ? 'Auto' : TIERS[ k ].label; b.onclick = () => { auto = k === 'auto'; if ( auto ) check(); else { setTier( k ); measure( 50 ).then( ms => { if ( ms && ! auto ) { fps = 1000 / ms; showTier(); } } ); } }; $( id ).append( b ); }
const measure = n => new Promise( r => { sample = { n, skip: 8, ms: [], done: r }; setTimeout( () => { if ( sample && sample.done === r ) { const o = sample.ms.sort( ( a, b ) => a - b ); sample = null; r( o.length > 4 ? o[ o.length >> 1 ] : null ); } }, 4000 ); } );
let checking = 0;
async function check() {

	const me = ++ checking; showTier( 'measuring…' ); let ms = await measure( 45 ); if ( me !== checking || ! auto ) return; const i = ORDER.indexOf( tier );
	if ( ms && ms < 18.5 && i < 3 ) { const was = tier; setTier( ORDER[ i + 1 ] ); showTier( 'measuring…' ); const m2 = await measure( 45 ); if ( me !== checking || ! auto ) return; if ( ! m2 || m2 > 19.5 ) setTier( was ); else ms = m2; }
	else for ( let j = i; ms && ms > 30 && j > 0; j -- ) { setTier( ORDER[ j - 1 ] ); showTier( 'measuring…' ); ms = await measure( 40 ) || ms; if ( me !== checking || ! auto ) return; }
	if ( ms ) fps = 1000 / ms; showTier( ms ? '' : 'speed not measured' );

}
let prev = 0;
function frame( now ) {

	requestAnimationFrame( frame ); const raw = ( now - prev ) / 1000; prev = now; if ( G.paused && ! sample || document.hidden ) return;
	const dt = clamp( raw, 0, 0.1 ); if ( raw < 0.5 ) fps = lerp( fps, 1 / Math.max( raw, 0.004 ), 0.06 );
	if ( sample ) { if ( sample.skip -- <= 0 ) sample.ms.push( raw * 1000 ); if ( sample.ms.length >= sample.n ) { const q = sample, o = q.ms.sort( ( a, b ) => a - b ); sample = null; q.done( o[ o.length >> 1 ] ); } }
	if ( ! G.paused ) tick( dt ); draw(); if ( auto && G.playing && ! sample ) { slow = fps < 26 ? slow + dt : Math.min( slow, 0 ) + ( slow < 0 ? dt : 0 ); if ( slow > 2.5 && ORDER.indexOf( tier ) > 0 ) setTier( ORDER[ ORDER.indexOf( tier ) - 1 ] ); }

}

// ---------------------------------------------------------------- start

const A = { G, P, W, snd, V3, wait, tween, until, say, goal, clock, route, HALL_IN, walkTo, stand, unstand, act, choose, line, look, hold, note, read, ask, joints, meter, sniff, trace, open, shut, next, windTimer, runOut, tube, lampAt, wide, soft, sOf, at, clamp, lerp, TIMER, setWalk, refresh, $, COLD, finish };
function titleShot() { // drawer 9, in the beam of a flashlight nobody is holding very still

	const p = innerWidth < innerHeight || innerWidth < 700; P.stand = { p: V3( p ? 8.62 : 8.78, 0, p ? 2.15 : 1.55 ) }; P.base.copy( P.stand.p ); G.guide = p ? V3( 8.60, 0.16, 0.05 ) : V3( 9.06, 1.10, 0.05 ); G.guideRate = 0; tmp.copy( G.guide ).sub( V3( P.base.x, 1.62, P.base.z ) ); P.yaw = Math.atan2( - tmp.x, - tmp.z ); P.pitch = Math.atan2( tmp.y, Math.hypot( tmp.x, tmp.z ) ); G.snapAim = true; G.black = G.blackTo = 0; G.beam = p ? V3( 8.60, 1.08, 0.1 ) : V3( 8.60, 1.10, 0.1 );

}
const ROUNDS = { 1: round1, 2: round2, 3: round3, 4: round4 }, START = { 1: [ [ - 6.4, 5.28 ], ...HALL_IN ], 2: [ [ - 7.0, 8.02 ], [ - 6.98, 7.45 ], [ - 6.93, 6.72 ], [ - 6.80, 5.95 ], [ - 6.35, 5.42 ], [ - 5.3, 5.25 ], ...HALL_IN ], 3: [ [ 2.215, 3.525 ], [ 2.9, 2.96 ], [ 4.4, 2.86 ], [ 5.4, 2.80 ], [ 6.4, 2.74 ], [ 7.4, 2.68 ], [ 8.70, 2.72 ] ], 4: [ [ 9.05, 1.80 ], [ 8.70, 2.72 ], [ 7.4, 2.68 ], [ 6.1, 2.74 ], [ 4.4, 2.78 ] ] };
const saved = progress( dev );
const store = { get() { try { return JSON.parse( localStorage.getItem( 'drawer9' ) ) || {}; } catch ( e ) { return {}; } }, set( v ) { try { localStorage.setItem( 'drawer9', JSON.stringify( { ...this.get(), ...v } ) ); } catch ( e ) {} } }; // only a convenience: which rounds you have finished
// put the building back the way a round expects to find it
function reset( n ) {

	jobs = []; hold_ = false; Object.assign( G, { round: n, fear: 0, scare: 0, torch: 1, torchNow: n === 1 ? 1 : 0, misses: 0, worn: 1, zoom: 1, zoomNow: 1, ended: false, asking: false, busy: false, ticking: false, wind: 0, windEnd: 0, fan: 1, breathT: 1, heartT: 1, puff: null, shake: 0, act: null, pick: null, guide: null, guideRate: 0, room: 0, weak: false, quiet: false, sag: 0, live: null, pace: 1, beam: null, rest: null, key: null, keyed: null, keyK: 0, held: n === 1, throb: 0, ring: null, title: false, playing: true, paused: false, snapAim: true, black: 1, blackTo: 1 } );
	for ( let i = 1; i <= 9; i ++ ) { W.setDrawer( i, 0, 0 ); W.setLatch( i, 0 ); } W.drawers[ 9 ].pivot.position.z = 0.03; W.setDoor( 0 ); W.setExam( 0 ); W.setFar( 0 ); W.lever.rotation.z = 0; W.arm.visible = false; W.passing = 0; W.drawers[ 3 ].tray.sheet.lay( 0, 0, 0 ); W.TUBES.forEach( ( t, i ) => { t.level = t.dead || i < 4 ? 0 : 1; } ); for ( const [ q, v ] of Object.entries( { desk: 1, heat: 1, win: 1, bench: 0, film: 1, crt: 1, ceil: 0, ring: 0, led: 0, bay: 0, yard: 1 } ) ) W.lamps[ q ].level = v; W.who.hall.visible = W.who.cold.visible = false; W.prints.visible = false; W.unroll( 0 ); W.roll.visible = true; W.light( 0, true );
	Object.assign( P, { phase: 0, off: V3(), yaw: - Math.PI / 2, pitch: - 0.04, lastTouch: - 9 } ); route( START[ n ] ); for ( const i of [ 'ask', 'meter', 'act', 'choices', 'end' ] ) $( i ).hidden = true; say( '' ); goal( '' );

}
function begin( n = 1 ) { snd.start(); snd.level( opt.mute ? 0 : 1, 0.01 ); $( 'title' ).hidden = true; $( 'deck' ).hidden = false; reset( n ); $( 'time' ).hidden = false; $( 'black' ).style.opacity = 1; refresh(); fit(); $( 'view' ).focus( { preventScroll: true } ); ROUNDS[ n ]( A ); }
function finish() { const n = G.round; G.ended = true; G.ring = null; setWalk( false ); $( 'deck' ).hidden = true; $( 'time' ).hidden = true; document.querySelectorAll( '.miss' ).forEach( e => { e.textContent = G.misses ? `Wrong answers: ${ G.misses }.` : 'No wrong answers.'; } ); store.set( { [ `round${ n }` ]: G.misses } ); saved.finish( n ); for ( const k of [ 1, 2, 3, 4 ] ) $( `end${ k }` ).hidden = k !== n; credit( n ); $( 'end' ).hidden = false; $( 'end' ).scrollTop = 0; $( n === 1 ? 'on2' : n === 2 ? 'on3' : n === 3 ? 'on4' : 'again4' ).focus( { preventScroll: true } ); }
// ---------------------------------------------------------------- extra credit: four rounds, one code
function credit( n ) { // n: the round whose end card it sits on, or 0 for the title screen

	const all = saved.all(), done = saved.done.size, keep = saved.saves ? 'Use the same browser for all four.' : 'This browser isn’t keeping your progress, so finish all four in this tab without closing it.';
	$( n ? 'creditEnd' + n : 'creditTitle' ).append( $( 'credit' ) ); $( 'credit' ).hidden = false;
	$( 'creditHead' ).hidden = ! all; $( 'creditForm' ).hidden = ! all; $( 'codeOut' ).hidden = $( 'userSay' ).hidden = true;
	$( 'creditText' ).textContent = all ? `You have finished all four rounds: ${ CREDIT.points } points of extra credit.` : `${ n ? 'That’s' : 'You have finished' } ${ done } of 4 rounds. ${ keep }`;

}
$( 'creditForm' ).onsubmit = e => {

	e.preventDefault(); const u = normalizeUser( $( 'user' ).value ), bad = u.length < 2 ? 'Type your D2L username first.' : '';
	$( 'userSay' ).textContent = bad; $( 'userSay' ).hidden = ! bad; $( 'codeOut' ).hidden = !! bad || ! saved.all(); if ( bad || ! saved.all() ) return;
	$( 'codeUser' ).textContent = u; $( 'codeVal' ).textContent = myCode( u ); $( 'copy' ).textContent = 'Copy username and code'; $( 'codeOut' ).scrollIntoView( { block: 'nearest' } );

};
$( 'user' ).oninput = () => { $( 'codeOut' ).hidden = $( 'userSay' ).hidden = true; };
$( 'copy' ).onclick = async () => { let ok = true; try { await navigator.clipboard.writeText( `${ $( 'codeUser' ).textContent } ${ $( 'codeVal' ).textContent }` ); } catch ( e ) { ok = false; } $( 'copy' ).textContent = ok ? 'Copied' : 'Couldn’t copy — write it down'; };

$( 'play' ).onclick = () => begin( 1 ); $( 'play2' ).onclick = $( 'on2' ).onclick = () => begin( 2 ); $( 'play3' ).onclick = $( 'on3' ).onclick = () => begin( 3 ); $( 'play4' ).onclick = $( 'on4' ).onclick = () => begin( 4 ); $( 'again' ).onclick = () => begin( 1 ); $( 'again2' ).onclick = () => begin( 2 ); $( 'again3' ).onclick = () => begin( 3 ); $( 'again4' ).onclick = () => begin( 4 );
applyOptions(); route( START[ 1 ] ); clock( 602 ); titleShot(); tick( 0.02 ); fit(); if ( saved.done.size ) credit( 0 ); // the code form, or how far along you are, is on the title too
const ready = ( id, label ) => { const n = + id.slice( 4 ) || 1; $( id ).disabled = false; $( id ).textContent = label + ( saved.done.has( n ) ? ' · finished ✓' : '' ); }, fonts = Promise.race( [ Promise.all( [ '40px "Special Elite"', '40px Kalam', '600 40px Oswald' ].map( f => document.fonts.load( f ) ) ).catch( () => {} ), new Promise( r => setTimeout( r, 2500 ) ) ] ), patience = s => new Promise( r => setTimeout( r, s * 1000 ) );
const loaded = snd.load( ( k, set ) => { const b = $( set === 1 ? 'play' : set === 2 ? 'play2' : set === 3 ? 'play3' : 'play4' ); if ( b.disabled ) b.textContent = `Loading the sound, ${ Math.round( k * 100 ) }%`; } );
fonts.then( () => W.fonts() ); Promise.all( [ Promise.race( [ loaded[ 1 ], patience( 14 ) ] ), fonts ] ).then( () => { ready( 'play', 'Start at 10 p.m.' ); if ( dev ) { window.__u = { G, P, W, tick, begin, A, snd, opt, applyOptions, setTier, fit, reset }; showTier( 'dev' ); } else { requestAnimationFrame( frame ); check(); } return Promise.race( [ loaded[ 2 ], patience( 14 ) ] ); } ).then( () => { ready( 'play2', 'Start at midnight' ); if ( dev ) window.__u.ready2 = true; return Promise.race( [ loaded[ 3 ], patience( 14 ) ] ); } ).then( () => { ready( 'play3', 'Start at 2 a.m.' ); if ( dev ) window.__u.ready3 = true; return Promise.race( [ loaded[ 4 ], patience( 14 ) ] ); } ).then( () => { ready( 'play4', 'Start at 4 a.m.' ); if ( dev ) window.__u.ready4 = true; } );
