---
title: An open-source image editor library for the browser, in TypeScript and FabricJS
description: "The inSales infographic editor for product photos needed canvas logic: objects, a change history, templates, image import and export. Inside one Vue component this logic would have been hard to test and impossible to reuse. So I wrote an open-source library from scratch in TypeScript on top of FabricJS and published it as an npm package. The infographic editor controls objects on the canvas through the library’s public API."
locale: en
slug: image-editor
published: true
cover: /images/work/image-editor/demo-sample-composition.webp
coverAlt: The public image editor demo with a sample composition, a selected heading and its object data in the Canvas State panel
category: Open source
year: Dec 2024 – present
context: Open source
role: "Author and maintainer of the library: architecture, public API, code, tests and releases"
stack: [TypeScript, FabricJS, HTML Canvas, Web Workers, Vite, Jest, Playwright, npm]
featured: false
order: 3
repository: https://github.com/Anu3ev/image-editor
demo: https://anu3ev.github.io/image-editor/
results:
  - value: "3,000+"
    label: "active inSales clients use the infographic editor built on top of this library"
  - value: ">2×"
    label: faster image loading after the move away from base64
  - value: "3,300+"
    label: "automated Jest and Playwright tests keep the library stable and reliable"
---
## The problem

At inSales, an e-commerce platform, I built an [infographic editor for product photos](/work/product-image-editor/): a tool that helps merchants prepare product photos for marketplaces right on the product page. With it, a merchant can add text and shapes to a photo, remove the background or apply a ready-made template. This editor needed canvas logic: different types of objects and their transforms, a change history, templates, image import and export. The easiest option would have been to write this logic inside the editor’s Vue component. But together these parts made up a separate system, and inside one Vue component it would have been hard to test and impossible to reuse. So I wrote it from scratch as a separate TypeScript library on top of FabricJS, a library for working with objects on an HTML canvas.

The main difficulty was that the parts of an image editor all depend on each other: images, text, shapes, layers, the change history, templates and snapping. Snapping means that an object aligns with neighboring objects while the user drags it. The same object could be created, copied, grouped, taken from a template, restored from a saved editor state or brought back with undo. In each of these cases it had to behave the same way.

The library is published on npm as [`@anu3ev/fabric-image-editor`](https://www.npmjs.com/package/@anu3ev/fabric-image-editor) under the MIT license. I described who uses the infographic editor and how its AI features work in the [infographic editor case study](/work/product-image-editor/). This case study is about the library itself.

## My role

I’m the author and maintainer of the library. I started working on it in December 2024. I used AI agents from the start, but the key things stayed with me: the architecture, the public API and code review. I wrote the code and the tests. I also set up the build, CI, npm releases and the deployment of the demo to GitHub Pages.

I published the first version of the package to npm on 23 May 2025. A week later, on 30 May, the infographic editor built on top of it went to production at inSales behind a feature flag. In total, I have published more than 240 versions of the package to npm. I have since left inSales, and I still maintain the library.

## What I built

### An app controls the editor through the public API

An app that uses the library passes it the ID of an HTML container, and the library initializes an editor in that container. The editor has a montage area (what design tools call an artboard): it sets the boundaries of the final composition, and only its content is exported.

```ts
import initEditor from '@anu3ev/fabric-image-editor'

const editor = await initEditor('editor', {
  montageAreaWidth: 512,
  montageAreaHeight: 512
})

await editor.imageManager.importImage({
  source: '/images/product.jpg',
  scale: 'image-contain'
})
```

Internally, the library is split into managers, and each manager controls one part of the editor. For example, `ImageManager` is responsible for image import and export, `HistoryManager` for the change history, `ShapeManager` for shapes with text, `TemplateManager` for templates and `SnappingManager` for snapping. The app calls the managers’ public methods and subscribes to the editor’s events, so it doesn’t need to change FabricJS objects directly.

An app can have its own business rules. Building them into the library’s internal logic would be a mistake, because the library would then fit only one product. So the app passes these rules to the library as functions. For example, in the inSales infographic editor the main product photo can’t be deleted, because it is used when templates are saved and applied. The app flags this photo in the object’s data and passes the library a `canDeleteObject` function that forbids deleting the flagged object. When the user copies the main photo, the `prepareObjectClone` function removes the flag from the copy, so a second main photo doesn’t appear on the canvas.

For the same reason, the library contains no AI models and makes no calls to AI services. The app sends a request to its own AI service and passes the resulting image or text to the editor through the same public API, so new AI features don’t add product-specific dependencies to the library. While the AI service processes a request, the library only locks the editor and shows an animation.

### An object keeps its data no matter how it is added to the editor

An object can get into the editor in several ways: it can be created, imported from a file, pasted from the clipboard, taken from a template, restored from a saved editor state or brought back with undo. In each case the object has to keep the standard FabricJS properties and the library’s own data: IDs, the lock state, the styles of individual parts of the text and the links between nested objects.

If the library’s data is lost in even one of these cases, the editor can no longer handle the object correctly. This happened with copying. While testing the first version of the infographic editor, a QA engineer found a bug: a copied SVG image couldn’t be deleted. In FabricJS an SVG image is a group of objects. The library used the `format` property to tell it apart from a regular group, which has to be ungrouped before it is deleted. When an object was copied, this property was lost, so the library treated the copy of the SVG as a regular group and couldn’t delete it. I fixed this bug the same day.

To keep the library’s data from being lost, the saved editor state, the change history, templates and the clipboard all use one serialization mechanism. Objects are saved to JSON and restored from it with the same list of custom properties.

### One user action is undone in one step

The change history has to reflect the user’s actions, not every internal operation of the library. For example, when the user adds more text to a shape, the library updates the text and recalculates the size of the shape. Technically these are several changes. If each of them were saved separately, the user would have to press Ctrl+Z several times to undo one action. So while a compound operation is running, the library pauses history recording and saves only the final state.

`HistoryManager` stores the initial state of the editor and a list of changes, and each change describes the difference between two consecutive states. On every save, `HistoryManager` serializes the current state and compares it with the previous one using the `jsondiffpatch` library. By default, the last 50 actions can be undone. When the user performs the 51st action, the very first one can no longer be undone. The library removes its record from the list, and the state of the editor after that first action becomes the new initial state.

In December 2025, the day before the infographic editor was rolled out in every newly created store, I was fixing a difficult bug in the undo/redo logic. The history was recording technical events that weren’t user actions, such as resizing the browser window. These records broke undo: for example, after applying several templates in a row, the user could no longer return to the first one with Ctrl+Z. I made the library normalize both states before comparing them. A change caused only by a new canvas size no longer counted as a user action and wasn’t recorded in the history. We managed to release the fix before the New Year code freeze (in Russia the main winter holidays start on 1 January). Later I reworked how the library handles coordinates, and the window size stopped affecting the editor state.

### Resizing the canvas moves the viewport, not the objects

The editor works with four coordinate systems at once. The positions of the montage area and the objects are set in scene coordinates. The viewport defines which part of the scene the user sees on screen, and it changes when the user zooms or pans. Templates store object positions relative to the montage area, and objects inside a group have local coordinates. If these systems get mixed up, objects shift when the canvas is resized, during cropping or when the editor state is restored.

![Two diagrams of the same scene before and after the browser window gets wider. In both, the montage area, an object with the coordinates left: 312, top: 344 and a group are in the same places. Only the viewport frame around them has changed: its width has grown from 680 to 960](/images/work/image-editor/coordinate-systems.svg)

Until 26 March 2026, the library re-centered the montage area every time the canvas size changed, and moved every object along with it. The canvas size changes together with the browser window, so every time the window was resized, the coordinates of all objects were recalculated. That is how those technical events ended up in the change history, and why the normalization was needed.

On 26 March 2026 I reworked this mechanism. Now, when the canvas size changes, the montage area and the objects stay where they are. Only the viewport moves, like a camera over the scene. Object coordinates are no longer recalculated, so a saved composition can’t change because the window was resized. The part of the normalization that kept these shifts out of the change history was no longer needed, and I removed it.

### Images are stored as Blobs, not as base64 strings

Early in development, before the first npm release, large images could be stored inside objects as base64: a string that contains the whole file. This string was saved in the editor state together with the object. Before every write to the history, the library serialized and compared the whole state, so large strings slowed down every save. In addition, the image was converted to base64 on the browser’s main thread, so import and export blocked the interface.

In April 2025 I moved images to Blobs and object URLs: the editor state now holds a short URL that points to a file in the browser’s memory, not the content of the file. I also moved two operations to a Web Worker: resizing large images on import, and converting an image to base64 when the app needs a string. Now these operations don’t block the browser’s main thread. The browser keeps a file in memory as long as an object URL for it exists, so the library keeps track of the object URLs it creates and revokes them when the editor is destroyed.

However, only the images that the app imported with the `importImage` method became Blobs. Images also get into the editor as part of a saved composition, and there are two ways to load one. In both, the composition is described in JSON, where each image is written as a URL or a base64 string. First, the app can pass a saved state in the `initialState` parameter when it creates the editor, and the editor opens with this composition. Second, the app can call the `templateManager.applyTemplate` method, which adds a template (a saved set of objects) to the montage area. This happens, for example, when the user chooses a template in the app’s interface.

Previously, in both cases the images were created straight from the JSON and weren’t cached as Blobs. On every undo and redo the library recreates the objects from a saved state. So each time the images were downloaded from their URLs again, and the base64 strings were saved in the change history. I fixed this for `initialState` in February 2026 and for templates in June 2026. Now, before applying a state or a template, the library loads all of its images once, stores them as Blobs and writes object URLs into the objects.

Once images were no longer stored as base64, they loaded more than twice as fast. Saving to the history was no longer slow, and import and export stopped blocking the interface.

### Export doesn’t change what the user sees on screen

A composition can be exported to PNG, JPEG, WebP, SVG or PDF. SVG export works only for compositions that consist entirely of vector objects, and a PDF contains a raster image of the composition.

On screen, the montage area is shown at a zoom level that fits the container, and it is centered. The file, however, must contain only the montage area, at its original size. To produce this image, the library has to reset the zoom, move the viewport to the top-left corner of the montage area and shrink the canvas to the size of the montage area. On the main canvas the user would see all of these changes, so the library makes them on a separate copy of the canvas and renders the image for export there. The zoom, the selection and the viewport on screen don’t change.

In September 2025 I fixed a bug where the pixel size of an exported image depended on the screen settings. When the browser zoom or the system display scaling wasn’t 100%, the image was saved with different dimensions. This happened because, by default, FabricJS multiplies the canvas resolution by the device pixel ratio (the ratio of physical screen pixels to CSS pixels). This value changes with the browser zoom and the system display scaling. I turned this multiplication off, and now a 512×512 composition is saved as a 512×512 pixel file on any screen.

In July 2026 I fixed another bug: images exported as JPEG had a gray border around the edges. The border came from an extra clipping mask (`clipPath`) on the copy of the canvas. During rendering, the canvas anti-aliased (smoothed) the edge of this mask. Now the library removes this mask from the copy during export.

### Text stays inside its shape

In the library, a shape with text is a FabricJS group of two objects: the shape itself and a text object. The text must stay inside the shape after any change. To do this, `ShapeManager` tracks changes and recalculates the size of the shape, the line breaks and the padding.

FabricJS groups also recalculate their own layout automatically: when a nested object changes, the group adjusts its size to the content and moves the nested objects. If this recalculation stayed on, it would run after `ShapeManager` had finished its calculation, and it could move the text or change the size of the shape. So I turned it off for shapes with text.

When the user types, the shape gets wider until it reaches the width of the montage area, and then the text starts wrapping. If the user makes the shape narrower, the text also wraps to a new line. When the user drags a corner handle of the shape, the font size doesn’t change. The library doesn’t scale the text with the shape. Instead, it re-wraps the text to fit the new size. The minimum width of a shape is one character plus padding. These rules apply in the same way while the user is dragging a resize handle, after they release the mouse button, and when a shape is restored from the history, copied or added from a template.

![Two frames from the public demo. On the left, a shape with the text MAKE IT YOURS on one line is selected. On the right, the same shape has been narrowed with a side handle, and the text has wrapped onto two lines and stayed inside the shape](/images/work/image-editor/demo-shape-text-wrap.webp)

### A template keeps its layout on a montage area of a different size

The same template can be applied to montage areas of different sizes. If a template stored object coordinates in pixels, the objects would end up in the wrong places on an area of a different size.

So a template stores object positions relative to the montage area, and for each axis it also stores an anchor point: the start, the center or the end. When the template is applied to an area of a different size, the library scales the objects to the new area and places them by their anchor points. For example, an object anchored to the end of the vertical axis stays at the bottom edge even if the montage area gets taller.

Bulk transfer of changes in the infographic editor is built on the same mechanism: the design of one product photo is saved as a temporary template and applied to the other photos of that product.

### I got the idea for snapping while building infographic templates

In the infographic editor, merchants get ready-made templates: the text and shapes in them are already in place, so a marketplace image doesn’t have to be built from scratch. I built these templates myself, right in the editor, from the designer’s Figma mockups. While doing this, I noticed that objects could only be placed by eye: I couldn’t see whether the edges of two shapes lined up or whether the gaps between them were equal. That way I couldn’t match a mockup exactly, and I would have had to redo each template many times.

I wanted the editor to help the way Canva does: an object snaps to the edge or center of a neighboring object, and the distances between objects are shown on screen. So in early December 2025 I added snapping, alignment guides and a measurement tool to the library, and in January 2026 I made snapping work during resizing too. At first I built this for myself, but then I decided that users would find it useful too.

An object snaps to the edges and center of the montage area, to the edges and centers of neighboring objects, and to positions where the gaps between objects are equal. When an object snaps, the editor shows an alignment guide. Holding the Ctrl key turns snapping off temporarily. While the Alt key is held, the editor shows the distances from the selected object to neighboring objects and to the edges of the montage area. All of these calculations run while the object is being dragged, and they take into account the zoom, the viewport and the sizes of objects after transforms.

![Two frames from the public demo. On the left, a button is being dragged: it has snapped to the left edge of the illustration, a guide shows the alignment, and two labels with the number 43 show equal gaps between the heading, the illustration and the button. On the right, with the Alt key held, the editor shows the distances from the button to the edges of the montage area](/images/work/image-editor/demo-snapping-and-measurements.webp)

### The composition changes only after the crop is applied

I added cropping in May 2026. It is a separate temporary mode in which the user can crop either an image or the whole montage area. While the user moves and resizes the crop box, the composition doesn’t change, and the crop box itself is not included in the change history, the saved state or the export. If the user applies the crop, the result is recorded in the history, and if they cancel it, the composition stays as it was.

![Crop mode for the montage area in the public demo: a crop box with a grid over the composition, and the Apply Crop and Cancel Crop buttons in the right panel](/images/work/image-editor/demo-canvas-crop-mode.webp)

### Tests check intermediate states too

I started writing unit tests with Jest in August 2025 and browser tests with Playwright in February 2026. The repository now has more than 2,000 Jest tests and more than 1,300 Playwright tests.

For interactive actions, checking only the final state isn’t enough: some bugs show up in the middle of a drag or a resize. So the browser tests check intermediate states too. For example, one test narrows several shapes with a side handle and checks that the text in them wraps while the handle is still moving, not only after the mouse button is released.

## Results

- The library became the foundation of the inSales infographic editor, which more than 3,000 active clients use. It also became a separate project of my own, and I’m still developing it today.
- The first version of the infographic editor built on top of the library went to production at inSales behind a feature flag on 30 May 2025.
- After the move away from base64, images load more than twice as fast.
- More than 3,300 automated Jest and Playwright tests keep the library stable and reliable.
- From 27 October to 25 November 2026 the package was downloaded from npm more than 2,000 times. As of 26 November 2026, the repository has 21 stars and 6 forks on GitHub.

## Where to try it

You can try the library in the [public demo](https://anu3ev.github.io/image-editor/): it calls the same public methods as any app built on top of the library. The source code and documentation are in the [GitHub repository](https://github.com/Anu3ev/image-editor), and the package can be installed from [npm](https://www.npmjs.com/package/@anu3ev/fabric-image-editor).
