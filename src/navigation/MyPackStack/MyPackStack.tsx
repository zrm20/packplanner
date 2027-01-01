import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ConfigurationsScreen } from '../../components/myPack/CoveragePrototype/ConfigurationsScreen';
import {
  CoverageScreen,
  RequirementScreen,
} from '../../components/myPack/CoveragePrototype/CoverageScreen';
import {
  GapItemScreen,
  PickPlannedGearScreen,
} from '../../components/myPack/CoveragePrototype/GapItemScreen';
import { coveragePrototypeEnabled } from '../../components/myPack/CoveragePrototype/coveragePrototype';
import { LoadListScreen } from '../../components/lists';
import { ChartScreen, ChecklistScreen, MyPackScreen } from '../../components/myPack';
import { MyPackStackParamList } from '../navigation.types';

const Stack = createNativeStackNavigator<MyPackStackParamList>();

export default function MyPackStack(): JSX.Element {
  return (
    <Stack.Navigator
      id="MyPackStack"
      initialRouteName="MyPackHome"
      screenOptions={{
        headerShown: false,
      }}>
      <Stack.Screen name="MyPackHome" component={MyPackScreen} />

      {coveragePrototypeEnabled && (
        <Stack.Group>
          <Stack.Screen name="PrototypeConfigurations" component={ConfigurationsScreen} />
          <Stack.Screen name="PrototypeCoverage" component={CoverageScreen} />
          <Stack.Screen name="PrototypeRequirement" component={RequirementScreen} />
          <Stack.Screen name="PrototypePickGear" component={PickPlannedGearScreen} />
          <Stack.Screen name="PrototypeGear" component={GapItemScreen} />
        </Stack.Group>
      )}

      <Stack.Group
        screenOptions={{
          presentation: 'containedModal',
        }}>
        <Stack.Screen name="Checklist" component={ChecklistScreen} />
        <Stack.Screen name="Chart" component={ChartScreen} />
        <Stack.Screen name="Lists" component={LoadListScreen} />
      </Stack.Group>
    </Stack.Navigator>
  );
}
