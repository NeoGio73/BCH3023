// The completion code for Drawer 9. One code for the whole night, tied to the student’s own username,
// so a code copied from somebody else does not check out. Same machinery as the other games, its own secret.
// The code is made the same way as in Daughter and Escape from Lewis Manor: SHA-256 of secret|username|fields, first 40 bits as
// 8 characters (no 0/O/1/I), shown as PREFIX-XXXX-XXXX. The fields are PREFIX | half-points | YYYY-MM-DD, with the player's own date.
// Everything happens in the browser. The username is never saved or sent. As in the other games, the secret ships with the page.

export const CREDIT = { prefix: 'DR9', secret: 'qswQ254qPhOpcMcSwPH2e8Pm', points: 8, rounds: 4 };

const CODE_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function normalizeUser( u ) {

	u = ( u || '' ).trim().toLowerCase().replace( / /g, '' );
	const at = u.indexOf( '@' );
	return at >= 0 ? u.slice( 0, at ) : u;

}

// compact SHA-256 (pure JS, identical to the other games)
function sha256( bytes ) {

	const K = new Uint32Array( [ 0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2 ] );
	const H = new Uint32Array( [ 0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19 ] );
	const len = bytes.length, total = ( ( len + 9 + 63 ) >> 6 ) << 6;
	const m = new Uint8Array( total ); m.set( bytes ); m[ len ] = 0x80;
	const bits = len * 8; const dv = new DataView( m.buffer );
	dv.setUint32( total - 4, bits >>> 0 ); dv.setUint32( total - 8, Math.floor( bits / 4294967296 ) );
	const W = new Uint32Array( 64 );
	const r = ( x, n ) => ( x >>> n ) | ( x << ( 32 - n ) );
	for ( let o = 0; o < total; o += 64 ) {

		for ( let i = 0; i < 16; i ++ ) W[ i ] = dv.getUint32( o + i * 4 );
		for ( let i = 16; i < 64; i ++ ) {

			const s0 = r( W[ i - 15 ], 7 ) ^ r( W[ i - 15 ], 18 ) ^ ( W[ i - 15 ] >>> 3 );
			const s1 = r( W[ i - 2 ], 17 ) ^ r( W[ i - 2 ], 19 ) ^ ( W[ i - 2 ] >>> 10 );
			W[ i ] = ( W[ i - 16 ] + s0 + W[ i - 7 ] + s1 ) >>> 0;

		}

		let [ a, b, c, d, e, f, g, h ] = H;
		for ( let i = 0; i < 64; i ++ ) {

			const t1 = ( h + ( r( e, 6 ) ^ r( e, 11 ) ^ r( e, 25 ) ) + ( ( e & f ) ^ ( ~ e & g ) ) + K[ i ] + W[ i ] ) >>> 0;
			const t2 = ( ( r( a, 2 ) ^ r( a, 13 ) ^ r( a, 22 ) ) + ( ( a & b ) ^ ( a & c ) ^ ( b & c ) ) ) >>> 0;
			h = g; g = f; f = e; e = ( d + t1 ) >>> 0; d = c; c = b; b = a; a = ( t1 + t2 ) >>> 0;

		}

		H[ 0 ] = ( H[ 0 ] + a ) >>> 0; H[ 1 ] = ( H[ 1 ] + b ) >>> 0; H[ 2 ] = ( H[ 2 ] + c ) >>> 0; H[ 3 ] = ( H[ 3 ] + d ) >>> 0;
		H[ 4 ] = ( H[ 4 ] + e ) >>> 0; H[ 5 ] = ( H[ 5 ] + f ) >>> 0; H[ 6 ] = ( H[ 6 ] + g ) >>> 0; H[ 7 ] = ( H[ 7 ] + h ) >>> 0;

	}

	const out = new Uint8Array( 32 );
	for ( let i = 0; i < 8; i ++ ) new DataView( out.buffer ).setUint32( i * 4, H[ i ] );
	return out;

}

// The checker's code function, with optional fields appended after the username
export function completionCode( prefix, secret, username, fields ) {

	const extra = fields && fields.length ? '|' + fields.join( '|' ) : '';
	const h = sha256( new TextEncoder().encode( secret + '|' + normalizeUser( username ) + extra ) );
	let v = 0n;
	for ( let i = 0; i < 5; i ++ ) v = ( v << 8n ) | BigInt( h[ i ] );
	let s = '';
	for ( let i = 0; i < 8; i ++ ) s += CODE_ALPHABET[ Number( ( v >> BigInt( 35 - 5 * i ) ) & 31n ) ];
	return `${ prefix }-${ s.slice( 0, 4 ) }-${ s.slice( 4 ) }`;

}

export const dayKey = d => `${ d.getFullYear() }-${ String( d.getMonth() + 1 ).padStart( 2, '0' ) }-${ String( d.getDate() ).padStart( 2, '0' ) }`;

export const myCode = ( username, day = dayKey( new Date() ) ) => completionCode( CREDIT.prefix, CREDIT.secret, username, [ CREDIT.prefix, Math.round( CREDIT.points * 2 ), day ] );

// Finished rounds are remembered in this browser. Where a browser won't store anything, the tab's own name carries them from one round to the next.
export function progress( test = false ) {

	const key = test ? 'drawer9.test' : 'drawer9.finished', tag = key + ':'; let saves = true;
	const parse = s => new Set( ( s || '' ).split( ',' ).map( Number ).filter( n => n >= 1 && n <= CREDIT.rounds ) ), read = () => { try { return localStorage.getItem( key ); } catch { saves = false; return null; } };
	const done = new Set( [ ...parse( read() ), ...parse( window.name.startsWith( tag ) ? window.name.slice( tag.length ) : '' ) ] );
	try { localStorage.setItem( key + '.ok', '1' ); localStorage.removeItem( key + '.ok' ); } catch { saves = false; }
	return { done, get saves() { return saves; }, all: () => done.size === CREDIT.rounds, finish( id ) { for ( const n of parse( read() ) ) done.add( n ); done.add( id ); const s = [ ...done ].sort().join(); try { localStorage.setItem( key, s ); } catch { saves = false; window.name = tag + s; } } };

}
