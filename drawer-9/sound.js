// Every sound in the game is a recording, cut and layered from public-domain sources (sounds/CREDITS.md lists them).
// Each one plays from the spot where it happens. The room adds its own echo, and a closed door muffles what's behind it.

const TAKES = { latch_up: 3, drawer_open: 2, tray_out: 2, tick: 4, tock: 4, tube_on: 4, light_off: 4, step_tile: 12, step_lino: 10, breath_in: 3, breath_out: 4, fear_in: 4, fear_out: 4, pencil: 2, check: 3, cloth: 4, groan: 2, pipe: 3, drip: 2, creak: 2 }; // more than one take, so nothing repeats exactly
const SINGLE = 'coldroom_open tray_stop tray_in tray_home drawer_shut latch_down latch_touch tray_alone slam hinge_slow wind ding hall_lamp heart cloth_fall slap knock_far knock_near dread fridge_stop far_door far_wheel passing torch_on torch_off beep count fridge_loop hall_loop buzz_loop ir_cold ir_hall'.split( ' ' );
const VOICES = 'b1 b2 b3 b4 b5a b5b b6 b7 d1 d2 d3 d4 d5 d6 d7'.split( ' ' ); // the two callers. These are the only sounds that aren't recordings of something real
const TWO = 'heater_loop machine_loop line_loop ring handset_up handset_down steps_above steps_stop chair coat door_wood switch tube_fail lamp_click load spin print_slip print_long tear blanket sting ir_office ir_exam'.split( ' ' );
const THREE_ = 'night_loop bay_door bay_lamp rack dith latch_bay yard_car ir_bay'.split( ' ' );
const KEENE = 'k1 k2 k3 k4 k5 k6 k7 k8'.split( ' ' ); // the pathologist on the telephone at four o’clock. Another made-up voice, not a person
const FOUR_ = KEENE.map( v => `v_${ v }` );
const FILES = { 1: [ ...SINGLE, ...Object.entries( TAKES ).flatMap( ( [ n, k ] ) => Array.from( { length: k }, ( _, i ) => `${ n }_${ i + 1 }` ) ) ], 2: [ ...TWO, ...VOICES.map( v => `v_${ v }` ) ], 3: THREE_, 4: FOUR_ };
const LOOP = { fridge_loop: 5.9, hall_loop: 8.0, buzz_loop: 6.2, heater_loop: 7.0, machine_loop: 6.0, line_loop: 5.0, night_loop: 9.0 }; // seconds from one join to the next

// the mix, in decibels. Quiet rooms, so the few loud things are loud
const MIX = { coldroom_open: 1, latch_up: - 1, drawer_open: 0, tray_out: - 1, tray_stop: - 3, tray_in: - 1, tray_home: - 1, drawer_shut: 0, latch_down: 0, latch_touch: - 5, tray_alone: 1, slam: 2, hinge_slow: - 3, wind: - 7, tick: - 4, tock: - 4, ding: 0, tube_on: 2, light_off: - 3, hall_lamp: - 3, step_tile: - 10, step_lino: - 10, pencil: - 7, check: - 8, cloth: - 6, cloth_fall: - 3, slap: 7, knock_far: 3, knock_near: 1, dread: - 2, fridge_stop: - 12, far_door: 2, far_wheel: 4, groan: - 16, pipe: - 10, drip: - 6, passing: - 4, creak: - 5, torch_on: - 6, torch_off: - 6, beep: - 8, count: - 10, heart: - 10, breath_in: - 18, breath_out: - 18, fear_in: - 11, fear_out: - 11,
	ring: 2, handset_up: - 4, handset_down: - 4, steps_above: 0, steps_stop: 0, chair: - 6, coat: - 6, door_wood: - 3, switch: - 4, tube_fail: 0, lamp_click: - 6, load: - 6, spin: - 8, print_slip: - 3, print_long: 0, tear: - 6, blanket: - 6, sting: 0, bay_door: 1, bay_lamp: - 4, rack: - 5, dith: - 7, latch_bay: - 2, yard_car: - 4 };
const dB = x => 10 ** ( x / 20 ), roomOf = p => p[ 2 ] < 4.1 ? ( p[ 0 ] > 9.45 ? 'bay' : 'cold' ) : p[ 2 ] < 6.27 ? 'hall' : p[ 0 ] < 0 ? 'office' : 'exam';

export class Morgue {

	constructor() { this.buf = {}; this.last = {}; this.door = 0; this.exam = 0; this.where = 'hall'; this.me = [ 0, 1.6, 5 ]; this.left = 1; }

	// fetch and decode them all while the title is up. A sound that won't load is skipped: the captions still carry the story
	load( progress = () => {} ) {

		const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; if ( ! O ) return { 1: Promise.resolve(), 2: Promise.resolve(), 3: Promise.resolve(), 4: Promise.resolve() }; if ( this.loading ) return this.loading; const c = new O( 2, 1, 48000 ), n = { 1: 0, 2: 0, 3: 0, 4: 0 };
		const one = async ( f, set, tries = 2 ) => {

			try { const r = await fetch( new URL( `sounds/${ f }.mp3`, import.meta.url ) ); if ( ! r.ok ) throw new Error( r.status ); const a = await r.arrayBuffer(); this.buf[ f ] = await new Promise( ( ok, no ) => { c.decodeAudioData( a, ok, no ); } ); progress( ++ n[ set ] / FILES[ set ].length, set ); }
			catch ( e ) { if ( tries ) { await new Promise( ok => setTimeout( ok, 500 ) ); return one( f, set, tries - 1 ); } console.warn( 'sound', f, e ); }

		}, all = set => Promise.all( FILES[ set ].map( f => one( f, set ) ) ).then( () => this.furnish() ), first = all( 1 ), second = first.then( () => all( 2 ) );
		const third = second.then( () => all( 3 ) );
		return this.loading = { 1: first, 2: second, 3: third, 4: third.then( () => all( 4 ) ) }; // round one's sounds first, then the rest while you read

	}

	start( ctx ) {

		if ( this.ctx ) { this.ctx.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if ( ! AC && ! ctx ) return;
		const c = this.ctx = ctx || new AC(), gain = ( v, to ) => { const g = c.createGain(); g.gain.value = v; if ( to ) g.connect( to ); return g; };
		// everything ends in a limiter, so nothing can jump out louder than it was meant to. The gain after it undoes the boost the browser adds
		const lim = c.createDynamicsCompressor(); lim.threshold.value = - 7; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.14; lim.connect( gain( 0.66, c.destination ) );
		this.out = gain( 1, lim ); this.bed = gain( 1, this.out ); // the bed is what goes quiet for a moment after something loud, the way your ears do
		this.rooms = {}; for ( const r of [ 'cold', 'hall', 'office', 'exam', 'bay' ] ) { const v = this.rooms[ r ] = c.createConvolver(); v.connect( this.out ); }
		// what never stops: the refrigeration, the air in the hall, one bad tube
		const lp = this.muffle = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = 0.3; lp.connect( this.bed ); this.fridge = gain( 0, lp ); this.air = gain( 0, this.bed ); this.buzz = gain( 0, this.bed ); this.heater = gain( 0, this.bed ); this.machine = gain( 0, this.bed ); this.wire = gain( 0, this.out ); this.night = gain( 0, this.bed );
		this.beds = { fridge_loop: this.fridge, hall_loop: this.air, buzz_loop: this.buzz, heater_loop: this.heater, machine_loop: this.machine, line_loop: this.wire, night_loop: this.night }; this.on = {}; this.furnish();

	}
	// give the rooms their echo and start the loops, as soon as both the sounds and the player are ready
	furnish() {

		const c = this.ctx; if ( ! c ) return; for ( const n in this.beds ) this.loop( n, this.beds[ n ] );
		for ( const r in this.rooms ) { const b = this.buf[ `ir_${ r }` ], v = this.rooms[ r ]; if ( ! b || v.buffer ) continue; if ( b.sampleRate === c.sampleRate ) { v.buffer = b; continue; }
			const O = window.OfflineAudioContext || window.webkitOfflineAudioContext, o = new O( 2, Math.ceil( b.duration * c.sampleRate ), c.sampleRate ), s = o.createBufferSource(); s.buffer = b; s.connect( o.destination ); s.start(); o.oncomplete = e => { if ( ! v.buffer ) v.buffer = e.renderedBuffer; }; o.startRendering(); } // an echo has to be at the same sample rate as the device

	}
	loop( n, to ) { const b = this.buf[ n ]; if ( ! b || this.on[ n ] ) return; const s = this.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.12; s.loopEnd = 0.12 + LOOP[ n ]; s.connect( to ); s.start( 0, Math.random() * 3 ); this.on[ n ] = s; }

	to( node, v, t = 0.4 ) { if ( this.ctx && node ) ( node.gain || node ).setTargetAtTime( v, this.ctx.currentTime, t ); }
	level( v, t = 0.4 ) { this.to( this.out, v, t ); }
	hold( on ) { if ( ! this.ctx ) return; clearTimeout( this.nap ); if ( on ) this.nap = setTimeout( () => this.ctx.suspend(), 220 ); else this.ctx.resume(); }
	duck( k = 0.2, s = 1.1 ) { if ( ! this.ctx ) return; const g = this.bed.gain, t = this.ctx.currentTime; g.cancelScheduledValues( t ); g.setTargetAtTime( k, t, 0.02 ); g.setTargetAtTime( 1, t + s, 0.9 ); }

	// where your ears are, once a frame. Sounds stay put in the room while you turn
	listen( p, f, where, door, exam = 0, far = 0 ) {

		this.me = [ p.x, p.y, p.z ]; this.where = where; this.door = door; this.exam = exam; this.far = far; if ( ! this.ctx ) return; const l = this.ctx.listener, t = this.ctx.currentTime;
		if ( l.positionX ) { for ( const [ q, v ] of [ [ l.positionX, p.x ], [ l.positionY, p.y ], [ l.positionZ, p.z ], [ l.forwardX, f.x ], [ l.forwardY, f.y ], [ l.forwardZ, f.z ] ] ) q.setTargetAtTime( v, t, 0.02 ); } else { l.setPosition( p.x, p.y, p.z ); l.setOrientation( f.x, f.y, f.z, 0, 1, 0 ); }

	}

	pick( n ) { const k = TAKES[ n ]; if ( ! k ) return this.buf[ n ]; let i; do i = 1 + Math.random() * k | 0; while ( i === this.last[ n ] && k > 1 ); this.last[ n ] = i; return this.buf[ `${ n }_${ i }` ]; }

	// p: where it is, in metres. g: louder or softer, in decibels. wet: how much of the room's echo. dull: a low-pass, in hertz. fall: how fast it fades with distance
	play( n, { p, g = 0, rate = 1, delay = 0, wet = 0.5, dull = 0, pan = 0, fall = 1, take, bus } = {} ) {

		const c = this.ctx, b = take ? this.buf[ `${ n }_${ take }` ] : this.pick( n ); if ( ! c || ! b ) return; const t = c.currentTime + delay, s = c.createBufferSource(), v = c.createGain(); s.buffer = b; s.playbackRate.value = rate; let end = v, d = 0, there = this.where, level = g + ( MIX[ n ] || 0 ), cut = dull || 20000;
		if ( p ) { if ( p.isVector3 ) p = [ p.x, p.y, p.z ]; d = Math.hypot( p[ 0 ] - this.me[ 0 ], p[ 1 ] - this.me[ 1 ], p[ 2 ] - this.me[ 2 ] ); there = roomOf( p ); cut = Math.min( cut, 20000 * Math.exp( - d / 11 ) ); if ( there !== this.where ) { for ( const r of [ there, this.where ] ) if ( r !== 'hall' ) { const open = r === 'bay' ? ( this.far || 0 ) : r === 'cold' ? ( this.where === 'bay' || there === 'bay' ? ( this.far || 0 ) : this.door ) : r === 'exam' ? this.exam : 0.8; cut = Math.min( cut, 700 + 6000 * open ); level -= 7 * ( 1 - open ) + 1; } } } // a wall or a shut door takes the top off a sound
		v.gain.value = dB( level ); s.connect( v ); if ( cut < 15000 ) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cut; f.Q.value = 0.4; v.connect( f ); end = f; }
		const far = Math.max( 1.6, d ) / 1.6;
		if ( p ) { const q = c.createPanner(); q.panningModel = 'HRTF'; q.distanceModel = 'inverse'; q.refDistance = 1.6; q.rolloffFactor = fall; if ( q.positionX ) { q.positionX.value = p[ 0 ]; q.positionY.value = p[ 1 ]; q.positionZ.value = p[ 2 ]; } else q.setPosition( ...p ); end.connect( q ).connect( bus || this.out ); }
		else if ( pan && c.createStereoPanner ) { const q = c.createStereoPanner(); q.pan.value = pan; end.connect( q ).connect( bus || this.out ); } else end.connect( bus || this.out );
		if ( wet ) { const w = c.createGain(); w.gain.value = wet / far ** ( 0.55 * fall ); end.connect( w ).connect( this.rooms[ there ] ); } // the echo fades more slowly than the sound, so far things are mostly echo
		s.start( t ); s.cut = () => { v.gain.cancelScheduledValues( c.currentTime ); v.gain.setTargetAtTime( 0, c.currentTime, 0.015 ); s.stop( c.currentTime + 0.12 ); }; return s;

	}

	// ---- the telephone, held to your right ear
	call( on ) { this.to( this.wire, on ? 0.16 : 0, on ? 0.05 : 0.02 ); }
	voice( id ) { const b = this.buf[ `v_${ id }` ]; if ( ! this.ctx || ! b ) return 0; this.play( `v_${ id }`, { pan: 0.34, wet: 0.05 } ); return b.duration; }

	// ---- you
	step( k = 1 ) { const tile = this.where === 'cold' || this.where === 'exam' || this.where === 'bay'; this.left = - this.left; this.play( tile ? 'step_tile' : 'step_lino', { g: - 5 * ( 1 - k ) + Math.random() * 2 - 1, rate: 0.96 + Math.random() * 0.08, pan: this.left * 0.12, wet: tile ? 0.22 : 0.15, bus: this.bed } ); }
	breath( f, len ) { const hot = f > 0.34, a = hot ? 'fear' : 'breath', g = hot ? - 7 + 8 * f : - 4 + 12 * f, r = 0.96 + Math.random() * 0.08; this.play( `${ a }_in`, { g, rate: r, wet: 0.12, delay: 0.02, bus: this.bed } ); this.play( `${ a }_out`, { g, rate: r, wet: 0.16, delay: len * ( hot ? 0.24 : 0.36 ), bus: this.bed } ); }
	heart( f ) { this.play( 'heart', { g: - 9 + 12 * f, wet: 0 } ); }

}
