export const $getElById = id => document.getElementById(id);

export const random = max => Math.ceil(Math.random() * max);

export const randomItem = arr => arr[random(arr.length) - 1];

export const randomRange = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
