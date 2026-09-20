---
title: Is an Object with a Property in my Array?
date: '2015-08-20 11:00:46+00:00'
author: Tim Bernhard
slug: ist-ein-objekt-mit-einer-eigenschaft-in-meinem-array
draft: false
categories:
  - JavaScript
translationKey: 2015-08-20-ist-ein-objekt-mit-einer-eigenschaft-in-meinem-array
aliases:
  - /ist-ein-objekt-mit-einer-eigenschaft-in-meinem-array/
  - /ist-ein-objekt-mit-einer-eigenschaft-in-meinem-array
---

The following code can be used to test whether an object in an 'array' array has a 'property' property with the value 'value':

```javascript
// test if a object located in 'arrray' has a 'property' which equals 'value'
var isInArray = function (array, property, value) {
        for (var i=0; i < array.length; i++) {
                if (array[i][property] === value) return true; 
            }
            return false;
};
```
