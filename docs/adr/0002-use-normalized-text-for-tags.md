# Use normalized text for tags

To keep user-defined tags flexible, store normalized strings on Locker items and use those strings as keys in each configuration's quantity map. Store configurations as user-owned Firestore documents alongside packs, items, and trip lists, and derive available tags from that user's items and configurations. This avoids a separate tag collection and makes a rename a change to every occurrence of the old string.

Show the normalized string as the label. Reserve “Rename everywhere” for changing every occurrence after previewing the affected items and configurations. Removing a tag from a single item leaves requirements intact, even when it was the last matching item.

Block a rename if the normalized destination already appears on any of the user's items or configurations. Combining two tags could collapse two requirements into one with an ambiguous quantity.
