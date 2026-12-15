'use strict';
const Firma=(()=>{
 const ids=['kaiju','paragon','lich','infinito','miku'];
 let motion=null;
 const enabled=()=>motion??!Pulsos.reduce.matches;

 const setMotion=value=>{motion=value};
 const names={
 mv:['Aliento atómico','Explosión atómica','Carga las placas y barre la zona con un haz azul.','Entra en modo fuego. Vuelve a pulsar Q para emitir un pulso nuclear.'],
 shin:['Aliento bifurcado','Rayos dorsales','Dispara por la boca y por la cola en las fases 3 y 4.','Descarga una lluvia de rayos violetas desde el lomo.'],
 m1:['Aliento de Ginza','Regeneración celular','El impacto final detona y suspende temporalmente la regeneración.','Recupera vida con rapidez y reduce el daño recibido.'],
 ult:['Rayo de los siete anillos','Catástrofe roja','El haz atraviesa siete anillos de energía.','Expande una oleada de polvo rojo y cristales.'],
 earth:['Rayo calorífico','Pulso electromagnético','Concentra calor en un haz estrecho de largo alcance.','Aturde a los enemigos y activa el sobrecalentamiento.'],
 sg:['Rayo corona','Campo de cristales','Proyecta un haz trenzado de energía dorada.','Invoca torres de cristal que disparan a los enemigos.']
 };
 function kit(c,st,f){
  const [a,u,ad,ud]=names[st],early=st==='shin'&&f<3,[name,cd,desc]=GZ_KIT[st].sec;
  return [{...c.ability,name:early?'Chorro branquial':a,desc:early?'Expulsa sangre alrededor y ralentiza a los enemigos.':ad},
  {...c.ult,name:early?'Erupción branquial':u,desc:early?'Tres oleadas dejan charcos que queman y frenan.':ud},
  {name:early?'Vapor de sangre':name,cd,desc:early?'Expulsa vapor a tu alrededor y causa daño continuo.':desc}]
 }
 return {ids,enabled,setMotion,kit}
})();
