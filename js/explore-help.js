// "Explore": small helpers for the content files explore-SCENE.js. Format of an entry: top of explore-data.js.
'use strict';
const inScene = (scene, ...all) => EXPLORE.push(...all.map(e => Object.assign({ scene }, e))), // these entries belong to that scene
  xwiki = (label, page) => ({ label: 'Wikipedia: ' + label, url: 'https://en.wikipedia.org/wiki/' + page });
