# PackPlanner

PackPlanner helps hikers organize gear in the Locker and plan what to take on a trip in My Pack.

## Language

**Pack plan**:
The gear and quantities a hiker intends to bring, as listed in My Pack.

**Checklist**:
The hiker's record of which planned gear they have physically put in their bag. A checkmark covers the full planned quantity of one item and expires if that quantity increases.

**Tag**:
A user-defined label for gear, independent of category, identified by its normalized text within one user's Locker and configurations. Normalization trims surrounding whitespace, lowercases the text, and replaces each run of whitespace with one hyphen.

**Configuration**:
A reusable set of one or more requirements, with a name unique to the user. A duplicate is an independent configuration with its own name.

**Active configuration**:
The optional configuration selected in My Pack, independent of the selected backpack. Emptying the pack plan keeps the selection, and a saved trip list uses the current requirements and Locker tags when loaded.

**Requirement**:
A tag and the minimum number of physical units needed with that tag, expressed as a positive whole number. A configuration can require a tag once, even when no Locker item has it.

**Coverage**:
The count of matching units in the pack plan for each requirement, independent of checklist marks. Each unit counts once toward every requirement whose tag it has.

**Gap**:
The number of additional matching units needed to meet a requirement.
