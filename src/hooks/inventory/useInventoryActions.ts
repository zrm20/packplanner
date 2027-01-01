import { addDoc, collection } from 'firebase/firestore';
import { useCallback } from 'react';
import { useDispatch } from 'react-redux';

import {
  coveragePrototypeEnabled,
  saveSampleItem,
} from '../../components/myPack/CoveragePrototype/coveragePrototype';
import { db } from '../../config/firebase';
import { emptyPack as emptyPackAction } from '../../redux/myPackSlice';
import { useSelector } from '../../redux/reduxHooks';
import { confirmDelete } from '../../utils';

export default function useInventoryActions() {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.user.user);

  const itemsCollection = collection(db, 'items');

  const addToInventory = useCallback(
    async function (newItem: ItemFormData): Promise<void> {
      if (coveragePrototypeEnabled) {
        dispatch(saveSampleItem(newItem));
        return;
      }
      const newItemDoc: ItemDocument = {
        ...newItem,
        uid: user!.uid,
      };
      await addDoc(itemsCollection, newItemDoc);
    },
    [dispatch, user]
  );

  function emptyPack(): void {
    confirmDelete(
      () => dispatch(emptyPackAction()),
      'Are you sure you want to remove all items from your pack?'
    );
  }

  return {
    addToInventory,
    emptyPack,
  };
}
