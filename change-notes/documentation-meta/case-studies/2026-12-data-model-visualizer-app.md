# Case study: Data Model Visualizer application help

## Change made

Rewrote the Usage section around using Data Model Visualizer rather than developing data models generally. Replaced ambiguous references to “model” with more specific references to CDL source files, an application's data model directory, and individual or combined diagrams. Added guidance on inspecting entities and relationships, and explained compilation and composition in terms of refreshing the diagrams.

## Why change was made

The reader wants to use Data Model Visualizer, not learn data modelling. The original wording assumed the reader already understood what “recompile the data model” meant and how compilation differs from composition. The revised wording identifies the actual commands and when they are needed, distinguishes the visualizer's compiled definitions from the live database, and describes the actions from the perspective of someone using the application. It also avoids telling developers to run composition manually when their normal `npm run dev` workflow already does so.

## Before (initial Usage draft)

### Usage

Data Model Visualizer displays compiled Simple CDL models rather than inspecting your live database.

Use **Change connection** to explore the combined project data model or the model of an individual enabled application.

When you change a CDL definition, recompile the data model. The combined project model is refreshed when you start your project using `npm run dev`, or by running `voyzu compose` while developing.

## After (approved Usage)

### Usage

Use **Change connection** to switch between an individual application's diagram and the combined project diagram.

Select an entity and choose **View details**, or select a relationship line to inspect the relationship.

The diagrams reflect compiled CDL definitions, not the live database.

If a diagram does not reflect recent changes to your CDL source files, run `voyzu compile-model` against the application's data model directory. To refresh the combined diagram, run `voyzu compose`, which also runs automatically on your next `npm run dev`.
