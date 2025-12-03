import { createSignalMutable } from '../../utils/signals/createSignalMutable';
import { traceHash } from '../../utils/string/traceHash';
import { Accessor } from 'solid-js';
import { SetterMutable } from '../types/SetterMutable';

export function useStore< TYPE >(
    value:TYPE,
    keyId?:number,
    persistense?:'sessionStorage'|'localStorage'|'memoryStorage'
  ):[ Accessor< TYPE >, SetterMutable< TYPE > ]{
  const persistense_ = persistense || 'memoryStorage'
    const [ getSignal, setSignal ] = createSignalMutable< TYPE >( value )
  // TODO has que se fije el key basado en contador o en traza dependiendo de si el modo es dev o prod
  const fingerPrint = traceHash()
  //const key = 'tirio-front-' + persistense_ + '-' + STORE_COUNTER ++
  const key = fingerPrint + ( keyId ? keyId : "" )
  console.log( "useStore: key", key, "persistense", persistense_ )
  let storage:Storage
  if( persistense_ == 'sessionStorage' || persistense_ == 'localStorage' ){
    storage = persistense_ == 'sessionStorage' ? sessionStorage : localStorage
    const recover = storage.getItem( key )
    console.log( "useStore: recover", JSON.parse( recover! ) )
    if( recover != null ){
      setSignal( JSON.parse( recover ) )
      console.log( "useStore: recovering", JSON.parse( recover ), "key", key )
    }
    else{
      setSignal( value )
      storage.setItem( key, JSON.stringify( getSignal() ) )
      console.log( "useStore: not recovering: value ", value, "key", key )
    }
  }
  //sessionStorage.setItem( key, JSON.stringify( value ) )
  const getter:Accessor< TYPE > = () => {
    return getSignal()
  }
  const setter:SetterMutable< TYPE > = ( value ) => {
    setSignal( value )
    if( persistense_ == 'sessionStorage' || persistense_ == 'localStorage' )
      storage.setItem( key, JSON.stringify( getSignal() ) )
    console.log( "useStore:setter getSignal()", getSignal(), "key", key, "value", value )

    return getSignal()
  }
  return [ getter, setter ]
}

