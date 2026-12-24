// The lens: haze and the flashlight's beam, bloom, then exposure, grade, grain.

import * as THREE from 'three';

const V = 'varying vec2 v; void main() { v = uv; gl_Position = vec4( position.xy, 0., 1. ); }';

export function createPost( renderer, scene, camera, { L, torch, shared } ) {

	const quad = new THREE.Mesh( new THREE.PlaneGeometry( 2, 2 ) ), S = new THREE.Scene(), C = new THREE.OrthographicCamera( - 1, 1, 1, - 1, 0, 1 ); S.add( quad ); quad.frustumCulled = false;
	const mk = ( u, f ) => new THREE.ShaderMaterial( { uniforms: u, vertexShader: V, fragmentShader: `varying vec2 v;\n${ f }`, depthTest: false, depthWrite: false, toneMapped: false } ), rt = ( w, h, o = {} ) => new THREE.WebGLRenderTarget( Math.max( 1, w | 0 ), Math.max( 1, h | 0 ), { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...o } );
	// smooth noise that tiles, for mist
	const n = 128, nd = new Uint8Array( n * n * 4 ), cell = Array.from( { length: 4 }, ( _, o ) => { const c = 8 << o; return { c, v: Float32Array.from( { length: c * c }, () => Math.random() ) }; } ); for ( let y = 0; y < n; y ++ ) for ( let x = 0; x < n; x ++ ) { let s = 0, a = 0.5; for ( const { c, v } of cell ) { const fx = x / n * c, fy = y / n * c, i = fx | 0, j = fy | 0, u = fx - i, w = fy - j, q = u * u * ( 3 - 2 * u ), r = w * w * ( 3 - 2 * w ), g = ( a, b ) => v[ ( b % c ) * c + a % c ]; s += a * ( ( g( i, j ) * ( 1 - q ) + g( i + 1, j ) * q ) * ( 1 - r ) + ( g( i, j + 1 ) * ( 1 - q ) + g( i + 1, j + 1 ) * q ) * r ); a *= 0.5; } nd.fill( Math.min( 255, s / 0.94 * 255 ), ( y * n + x ) * 4, ( y * n + x ) * 4 + 3 ); nd[ ( y * n + x ) * 4 + 3 ] = Math.random() * 255; }
	const tN = new THREE.DataTexture( nd, n, n ); tN.wrapS = tN.wrapT = THREE.RepeatWrapping; tN.magFilter = tN.minFilter = THREE.LinearFilter; tN.needsUpdate = true;

	const haze = mk( { tD: { value: null }, tN: { value: tN }, uInv: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uLP: { value: new THREE.Vector3() }, uLD: { value: new THREE.Vector3() }, uK: { value: 0 }, uT: shared.uTime, uMist: { value: 1 }, uSpill: { value: 0 }, uBay: { value: 0 }, uBreath: { value: new THREE.Vector4( 0, 0, 0, 0 ) }, uJ: { value: 0 }, uCA: L.cold.uA, uCB: L.cold.uB, uCC: L.cold.uC, uHA: L.hall.uA, uHB: L.hall.uB, uHC: L.hall.uC, uSA: { value: L.office.uA.value }, uSB: { value: L.office.uB.value }, uSC: { value: L.office.uC.value } }, `
uniform sampler2D tD, tN; uniform mat4 uInv; uniform vec3 uEye, uLP, uLD; uniform float uK, uT, uMist, uSpill, uJ, uBay; uniform vec4 uBreath; uniform vec3 uCA[6], uCB[6], uCC[6], uHA[6], uHB[6], uHC[6], uSA[6], uSB[6], uSC[6];
vec3 near( vec3 p, vec3 a, vec3 b, vec3 c ) { vec3 d = b - a; float h = clamp( dot( p - a, d ) / dot( d, d ), 0., 1. ); vec3 q = a + d * h - p; return c / ( dot( q, q ) + .10 ); }
void main() {
	vec4 w = uInv * vec4( v * 2. - 1., texture2D( tD, v ).x * 2. - 1., 1. ); vec3 e = w.xyz / w.w, d = e - uEye; float len = min( length( d ), 13. ); d = normalize( d );
	float j = fract( 52.9829189 * fract( dot( gl_FragCoord.xy + floor( uJ * 64. ) * 5.588, vec2( .06711056, .00583715 ) ) ) ), st = len / float( STEPS ); vec3 s = vec3( 0. ); float tr = 1.;
	for ( int i = 0; i < STEPS; i ++ ) { vec3 p = uEye + d * st * ( float( i ) + j ); bool bay = p.x > 9.45 && p.z < 4.1, cold = p.z < 4.1 && ! bay, side = p.z > 6.25 || bay; float n1 = texture2D( tN, p.xz * .055 + vec2( uT * .006, uT * .004 ) + p.y * .05 ).r, n2 = texture2D( tN, p.xz * .13 - vec2( uT * .011, - uT * .008 ) + p.y * .11 ).r;
		float low = bay ? uBay * exp( - max( p.y, 0. ) / .50 ) * smoothstep( .36, .80, n1 * .6 + n2 * .4 ) * 1.45 : cold ? exp( - max( p.y, 0. ) / .16 ) * smoothstep( .34, .76, n1 * .62 + n2 * .38 ) : uSpill * exp( - max( p.y, 0. ) / .22 ) * smoothstep( 3.4, .2, length( p.xz - vec2( 1.05, 4.6 ) ) ) * smoothstep( .28, .66, n1 * .6 + n2 * .4 ) * 3.2;
		float den = ( bay ? .0085 : cold ? .030 : side ? .011 : .017 ) * ( .55 + .9 * n1 ) + low * .22 * uMist * smoothstep( .5, 2.2, distance( p, uEye ) ); vec3 b = p - uBreath.xyz; den += uBreath.w * exp( - dot( b, b ) * 34. ) * ( .5 + n2 ) * 1.6;
		vec3 l = vec3( 0. ); if ( cold ) for ( int k = 0; k < 5; k ++ ) l += near( p, uCA[ k ], uCB[ k ], uCC[ k ] ); else if ( side ) for ( int k = 0; k < 6; k ++ ) l += near( p, uSA[ k ], uSB[ k ], uSC[ k ] ); else for ( int k = 0; k < 6; k ++ ) l += near( p, uHA[ k ], uHB[ k ], uHC[ k ] );
		vec3 q = p - uLP; float r = dot( q, q ), c = dot( q, uLD ) / sqrt( r ); l = l * .085 + uK * ( .22 * smoothstep( .905, .97, c ) + .78 * smoothstep( .968, .996, c ) ) / ( r + .35 ) * vec3( 1., .93, .82 );
		s += tr * den * l * st; tr *= exp( - den * st * .8 ); }
	gl_FragColor = vec4( s, tr ); }` );
	const down = mk( { t: { value: null }, p: { value: new THREE.Vector2() }, k: { value: 0 } }, 'uniform sampler2D t; uniform vec2 p; uniform float k; void main() { vec3 a = texture2D( t, v ).rgb * 4.; a += texture2D( t, v + p ).rgb + texture2D( t, v - p ).rgb + texture2D( t, v + vec2( p.x, - p.y ) ).rgb + texture2D( t, v - vec2( p.x, - p.y ) ).rgb; a /= 8.; if ( any( isnan( a ) ) || any( isinf( a ) ) ) a = vec3( 0. ); if ( k > 0. ) { float l = max( a.r, max( a.g, a.b ) ); a *= max( 0., l - k ) / max( l, 1e-4 ); a = min( a, vec3( 24. ) ); } gl_FragColor = vec4( a, 1. ); }' );
	const up = mk( { t: { value: null }, b: { value: null }, p: { value: new THREE.Vector2() } }, 'uniform sampler2D t, b; uniform vec2 p; void main() { vec3 a = texture2D( t, v + vec2( p.x, 0. ) * 2. ).rgb + texture2D( t, v - vec2( p.x, 0. ) * 2. ).rgb + texture2D( t, v + vec2( 0., p.y ) * 2. ).rgb + texture2D( t, v - vec2( 0., p.y ) * 2. ).rgb + 2. * ( texture2D( t, v + p ).rgb + texture2D( t, v - p ).rgb + texture2D( t, v + vec2( p.x, - p.y ) ).rgb + texture2D( t, v - vec2( p.x, - p.y ) ).rgb ); gl_FragColor = vec4( a / 12. + texture2D( b, v ).rgb, 1. ); }' );
	const last = mk( { t: { value: null }, tH: { value: null }, tB: { value: null }, tN: { value: tN }, px: { value: new THREE.Vector2() }, uExp: { value: 1 }, uT: shared.uTime, uFade: { value: 1 }, uGrain: { value: 1 }, uLens: { value: 1 }, uFear: { value: 0 }, uThrob: { value: 0 }, uAsp: { value: 1.6 }, uJ: { value: 0 } }, `
uniform sampler2D t, tH, tB, tN; uniform vec2 px; uniform float uExp, uT, uFade, uGrain, uLens, uFear, uThrob, uAsp, uJ;
vec4 fog( vec2 q ) { vec4 s = texture2D( tH, q ) * 2.; for ( int i = 0; i < 8; i ++ ) { float a = float( i ) * .7854 + .3; s += texture2D( tH, q + px * vec2( cos( a ), sin( a ) ) * ( i % 2 == 0 ? 1.3 : 2.4 ) ); } return s / 10.; }
vec3 film( vec3 x ) { x = max( vec3( 0. ), x - .002 ); return clamp( ( x * ( 2.51 * x + .03 ) ) / ( x * ( 2.43 * x + .59 ) + .14 ), 0., 1. ); }
void main() { vec2 c = v - .5; float r2 = dot( c * vec2( min( uAsp, 1.8 ), 1. ), c * vec2( min( uAsp, 1.8 ), 1. ) ); vec2 q = .5 + c * ( 1. - uLens * .035 * ( .5 - r2 ) ), a = c * r2 * uLens * ( .0045 + .008 * uFear );
	vec3 x = vec3( texture2D( t, q + a ).r, texture2D( t, q ).g, texture2D( t, q - a ).b ); if ( uThrob > .01 ) x = mix( x, texture2D( t, q + vec2( .011, .003 ) * uThrob ).rgb, .42 * uThrob ); if ( any( isnan( x ) ) || any( isinf( x ) ) ) x = vec3( 0. ); vec4 h = fog( q ); x = x * h.a + h.rgb + texture2D( tB, q ).rgb * .040; x *= uExp * ( 1. - smoothstep( .10, .95 - .22 * uFear, r2 * 1.35 ) * .86 );
	float y = dot( x, vec3( .3, .59, .11 ) ); x = mix( vec3( y ), x, .90 ); x = film( x * .86 ); y = dot( x, vec3( .3, .59, .11 ) ); x = mix( x * vec3( .90, 1.01, 1.05 ), x * vec3( 1.03, 1., .955 ), smoothstep( .06, .60, y ) ); // cold in the shadows, a little warm where it is bright
	float g = texture2D( tN, gl_FragCoord.xy / 128. + vec2( uJ, uJ * 1.7 ) ).a + texture2D( tN, gl_FragCoord.xy / 128. + vec2( uJ * 2.3 + .37, - uJ ) ).a - 1.; x = pow( max( x, 0. ), vec3( 1. / 2.2 ) ); x += g * uGrain * mix( .050, .016, smoothstep( 0., .5, y ) ); gl_FragColor = vec4( x * uFade, 1. ); }` );

	let main = null, fog = null, D = [], Up = [], W = 2, H = 2, levels = 0; const vp = new THREE.Matrix4(), blit = ( m, to ) => { quad.material = m; renderer.setRenderTarget( to ); renderer.render( S, C ); };
	return {

		haze, last, get size() { return [ W, H ]; }, side( r ) { haze.uniforms.uSA.value = L[ r ].uA.value; haze.uniforms.uSB.value = L[ r ].uB.value; haze.uniforms.uSC.value = L[ r ].uC.value; }, bay( k ) { haze.uniforms.uBay.value = k; },
		resize( w, h, Q ) {

			W = w; H = h; for ( const r of [ main, fog, ...D, ...Up ] ) if ( r ) { r.depthTexture?.dispose(); r.dispose(); }
			main = rt( w, h, { depthBuffer: true, samples: Q.aa } ); main.depthTexture = new THREE.DepthTexture( w, h, THREE.UnsignedIntType ); fog = rt( w / Q.fog, h / Q.fog ); D = []; Up = []; levels = Q.bloom; for ( let i = 1; i <= levels; i ++ ) { D.push( rt( w >> i, h >> i ) ); if ( i < levels ) Up.push( rt( w >> i, h >> i ) ); }
			haze.defines = { STEPS: Q.steps }; haze.needsUpdate = true; last.uniforms.uAsp.value = w / h;

		},
		render( cw, ch ) {

			renderer.setRenderTarget( main ); renderer.render( scene, camera ); const j = Math.random(); haze.uniforms.uJ.value = last.uniforms.uJ.value = j;
			vp.multiplyMatrices( camera.projectionMatrix, camera.matrixWorldInverse ).invert(); const u = haze.uniforms; u.uInv.value.copy( vp ); u.uEye.value.setFromMatrixPosition( camera.matrixWorld ); u.uLP.value.copy( torch.position ); u.uLD.value.copy( torch.target.position ).sub( torch.position ).normalize(); u.uK.value = torch.intensity * 0.036; u.tD.value = main.depthTexture; blit( haze, fog );
			let src = main; D.forEach( ( d, i ) => { down.uniforms.t.value = src.texture; down.uniforms.k.value = i ? 0 : 0.7; down.uniforms.p.value.set( 1 / src.width, 1 / src.height ); blit( down, d ); src = d; } );
			for ( let i = levels - 2; i >= 0; i -- ) { up.uniforms.t.value = src.texture; up.uniforms.b.value = D[ i ].texture; up.uniforms.p.value.set( 0.5 / src.width, 0.5 / src.height ); blit( up, Up[ i ] ); src = Up[ i ]; }
			last.uniforms.t.value = main.texture; last.uniforms.tH.value = fog.texture; last.uniforms.tB.value = src.texture; last.uniforms.px.value.set( 1 / fog.width, 1 / fog.height ); blit( last, null );

		}

	};

}
