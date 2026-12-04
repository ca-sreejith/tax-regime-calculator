// Copyright (c) 2026 Sreejith S. Original project attribution.
export const AUTHOR = Object.freeze({
  name: 'Sreejith S',
  designation: '', // Add Chartered Accountant only after entitled to use it.
  credit: 'Designed and developed by',
  linkedin: 'https://www.linkedin.com/in/casreejith/',
  version: '1.0.0-rc.1',
  provenance: '7e32b9c4-40a7-4f1d-9ce6-22f73c011e56'
});
export const authorDisplayName = ({name, designation} = AUTHOR) =>
  designation ? name + ' | ' + designation : name;
