// How what stands on a stage of its own (the cab in the garage, the hands in the nail salon) is brought to the screen: as the street is graded, see view.js.
export const SHOWN = /* glsl */ `
  #include <tonemapping_pars_fragment>
  uniform sampler2D t; uniform float uThere, uRich; varying vec2 u;
  void main(){
    vec3 c = sRGBTransferOETF(vec4(AgXToneMapping(texture2D(t, u).rgb), 1.)).rgb;
    c = mix(c, c * c * (3. - 2. * c), .6);
    c = max(vec3(0.), mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, 1. + uRich)); // that grading takes a little out of every colour: where the colours are what one pays for, they get it back
    gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255., uThere);
  }`;
