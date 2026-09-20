---
title: Ist ein Objekt mit einer Eigenschaft in meinem Array?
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

Mit folgendem Code können Sie testen, ob ein Objekt in einem Array 'array' eine Eigenschaft 'property' mit dem Wert 'value' hat.
    
    // test if a object located in 'arrray' has a 'property' which equals 'value'
    var isInArray = function (array, property, value) {
           for (var i=0; i < array.length; i++) {
                    if (array[i][property] === value) return true; 
                }
                return false;
    };
