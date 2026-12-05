# Grading findings in design documents and specs

Read when the reviewed change includes a design document or spec. For those findings this rule replaces Step 6's goal-based downgrade; code findings keep it.

Review decisions that need settling before work starts. Explain what would go wrong if the design shipped as written. Leave implementation and test detail to the build unless settling it now changes a design decision or protects a guarantee. Flag false claims and checks that would pass with the feature missing. Security, auth and data-loss findings keep their impact severity.
