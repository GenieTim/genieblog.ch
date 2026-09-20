---
title: 'JavaScript: Catch Windows Phone Hardware Backbutton'
date: '2015-03-30 02:33:06+00:00'
author: Tim Bernhard
slug: javascript-windows-phone-hardware-backbutton-abfangen
draft: false
categories:
  - JavaScript
  - App
  - HTML5
  - Programmierung
  - Windows Phone
translationKey: 2015-03-30-javascript-windows-phone-hardware-backbutton-abfangen
aliases:
  - /javascript-windows-phone-hardware-backbutton-abfangen/
  - /javascript-windows-phone-hardware-backbutton-abfangen
---

When programming a Windows Phone application with JavaScript, the "back" button at the bottom left of the smartphone can also be intercepted in order to carry out an alternative activity, for example, ending the application.
In the following I would like to explain the procedure.

In the crucial HTML page, a _WinJS Application Control_ element must be created with the parameter `onbackclick: myFunction`, where _myFunction_ corresponds to the function that is called when the back button is clicked.
This should look something like this:

    <div data-win-control="WinJS.Application." data-win-options="{onbackclick : meineFunktion}" />

The EventHandler "backclick" can then be used.
For example like this:
    
    document.addEventListener("backclick", meineFunktion);

However, to suppress the default behavior, the termination of the application, `true` must be returned.
A recommended use is in the file `default.js`:

    app.onbackclick = function (evt) {
       meineFunktion();
       return true;
    }
