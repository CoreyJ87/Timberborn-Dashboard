export interface HttpWeatherInfo {
  IsHazardousWeather: boolean;
  HazardousWeatherType: string | null;
  Cycle: number;
  CycleDay: number;
  TotalCycleDays: number;
  HazardousWeatherStartDay: number;
  TemperateWeatherDuration: number;
  HazardousWeatherDuration: number;
  WindStrength: number;
}

export interface HttpTimeInfo {
  PartialDayNumber: number;
  TotalDayNumber: number;
  HoursPassedToday: number;
  DaytimeLengthInHours: number;
  NighttimeLengthInHours: number;
  IsDaytime: boolean;
  FormattedTime: string;
  Cycle: number;
  CycleDay: number;
}

export interface HttpStreamGauge {
  EntityId: string;
  Name: string | null;
  WaterLevel: number;
  HighestWaterLevel: number;
  LowestWaterLevel: number | null;
}

export interface HttpDepthSensor {
  EntityId: string;
  Name: string | null;
  CurrentDepth: number | null;
  Threshold: number | null;
  ThresholdMode: string | null;
  IsActive: boolean;
}

export interface HttpWaterInfo {
  StreamGauges: HttpStreamGauge[];
  DepthSensors: HttpDepthSensor[];
}

export interface HttpGoodSummary {
  GoodId: string;
  Amount: number;
}

export interface HttpDistrictResources {
  DistrictId: string;
  DistrictName: string;
  Goods: HttpGoodSummary[];
}

export interface HttpResourceInfo {
  TotalGoods: HttpGoodSummary[];
  ByDistrict: HttpDistrictResources[];
}

export interface HttpMechanicalNode {
  EntityId: string;
  Name: string | null;
  PowerOutput: number;
  PowerInput: number;
  IsActive: boolean;
}

export interface HttpPowerGrid {
  CurrentPowerSupply: number;
  CurrentPowerDemand: number;
  Nodes: HttpMechanicalNode[];
}

export interface HttpPowerInfo {
  Grids: HttpPowerGrid[];
}

export interface HttpDistrict {
  EntityId: string;
  Name: string;
  Adults: number;
  Children: number;
  Bots: number;
}

export interface HttpDistrictInfo {
  Districts: HttpDistrict[];
}

export interface HttpNeedSummary {
  Id: string;
  AvgPoints: number;
  MaxPoints: number;
  AvgWellbeingContribution: number;
  Enabled: boolean;
  SatisfiedCount: number;
  TotalCount: number;
}

export interface HttpWellbeingInfo {
  AverageWellbeing: number;
  PopulationCount: number;
  Needs: HttpNeedSummary[];
}

export interface HttpLever {
  EntityId: string;
  Name: string | null;
  IsOn: boolean;
  IsSpringReturn: boolean;
  IsPinned: boolean;
}

export interface HttpLeverList {
  Levers: HttpLever[];
}

export interface HttpEntityModel {
  EntityId: string;
  State: number;
}

export interface HttpCharacter {
  Entity: HttpEntityModel;
  Type: number;
  Name: string;
  ImagePath: string | null;
  Age: number;
  Progress: number;
  Dwelling: string | null;
  Workplace: string | null;
  District: string | null;
  Wellbeing: number;
  Bonuses: { Item1: string; Item2: number }[];
}

export interface HttpCharacterBuilding {
  Id: string;
  ImagePath: string | null;
  Name: string;
  LabelName: string;
}

export interface HttpPopulation {
  Adult: HttpCharacter[];
  Child: HttpCharacter[];
  Bot: HttpCharacter[];
  RelevantBuildings: Record<string, HttpCharacterBuilding>;
}

export interface HttpGameVersion {
  Full: string;
}

export interface HttpMod {
  Id: string;
  Name: string;
  Version: HttpGameVersion;
  Path: string;
  Active: boolean;
}

export interface HttpHomePageInfo {
  GameVersion: HttpGameVersion;
  Mods: HttpMod[];
}

export interface HttpAutomationNode {
  EntityId: string;
  Name: string | null;
  ComponentType: string;
  IsOutputActive: boolean;
  Properties: Record<string, unknown>;
}

export interface HttpAutomationInfo {
  Nodes: HttpAutomationNode[];
}

export interface HttpStatistic {
  Id: string;
  Value: number;
}

export interface HttpStatisticsInfo {
  Statistics: HttpStatistic[];
}
