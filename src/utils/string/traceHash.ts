import { hash10 } from '../math/cripto';
import { firstLines } from './firstLines';

export function traceHash(){
  //return hash10( new Error().stack!.split( "\n" ).slice( 0, 10 ).join( "" ) )
  return hash10( firstLines( new Error().stack!, 10 ) )
}

