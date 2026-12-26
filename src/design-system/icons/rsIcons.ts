// Bundle SVG URLs so survey markers also work outside the mobile workspace.
import iconArrowBendUpLeft from '@phosphor-icons/core/regular/arrow-bend-up-left.svg?url';
import iconArrowBendUpRight from '@phosphor-icons/core/regular/arrow-bend-up-right.svg?url';
import iconArrowLineUp from '@phosphor-icons/core/regular/arrow-line-up.svg?url';
import iconArrowUp from '@phosphor-icons/core/regular/arrow-up.svg?url';
import iconArrowsClockwise from '@phosphor-icons/core/regular/arrows-clockwise.svg?url';
import iconArrowsInLineHorizontal from '@phosphor-icons/core/regular/arrows-in-line-horizontal.svg?url';
import iconBarricade from '@phosphor-icons/core/regular/barricade.svg?url';
import iconBridge from '@phosphor-icons/core/regular/bridge.svg?url';
import iconBroadcast from '@phosphor-icons/core/regular/broadcast.svg?url';
import iconCar from '@phosphor-icons/core/regular/car.svg?url';
import iconDotsThree from '@phosphor-icons/core/regular/dots-three.svg?url';
import iconEye from '@phosphor-icons/core/regular/eye.svg?url';
import iconFactory from '@phosphor-icons/core/regular/factory.svg?url';
import iconFlag from '@phosphor-icons/core/regular/flag.svg?url';
import iconGarage from '@phosphor-icons/core/regular/garage.svg?url';
import iconGasPump from '@phosphor-icons/core/regular/gas-pump.svg?url';
import iconGate from '@phosphor-icons/core/regular/door.svg?url';
import iconGitBranch from '@phosphor-icons/core/regular/git-branch.svg?url';
import iconGitFork from '@phosphor-icons/core/regular/git-fork.svg?url';
import iconHouse from '@phosphor-icons/core/regular/house.svg?url';
import iconInfo from '@phosphor-icons/core/regular/info.svg?url';
import iconIntersection from '@phosphor-icons/core/regular/intersection.svg?url';
import iconLightning from '@phosphor-icons/core/regular/lightning.svg?url';
import iconMapPin from '@phosphor-icons/core/regular/map-pin.svg?url';
import iconMountains from '@phosphor-icons/core/regular/mountains.svg?url';
import iconPath from '@phosphor-icons/core/regular/path.svg?url';
import iconPlus from '@phosphor-icons/core/regular/plus.svg?url';
import iconQuestion from '@phosphor-icons/core/regular/question.svg?url';
import iconRoadHorizon from '@phosphor-icons/core/regular/road-horizon.svg?url';
import iconSignpost from '@phosphor-icons/core/regular/signpost.svg?url';
import iconTicket from '@phosphor-icons/core/regular/ticket.svg?url';
import iconTrafficSignal from '@phosphor-icons/core/regular/traffic-signal.svg?url';
import iconTrain from '@phosphor-icons/core/regular/train.svg?url';
import iconTrainTrack from '@phosphor-icons/core/regular/train-regional.svg?url';
import iconTree from '@phosphor-icons/core/regular/tree.svg?url';
import iconWarning from '@phosphor-icons/core/regular/warning.svg?url';
import iconWaves from '@phosphor-icons/core/regular/waves.svg?url';

export const RsIcons = {
    // State / Types
    obstruction: iconBarricade,
    observation: iconEye,
    information: iconInfo,

    // Main Categories
    road: iconRoadHorizon,
    bridge: iconBridge,
    powerLine: iconLightning,
    railCrossing: iconTrain,
    intersection: iconIntersection,
    overhead: iconArrowLineUp,
    other: iconDotsThree,

    // Road Subtypes
    roadStraight: iconArrowUp,
    roadNarrow: iconArrowsInLineHorizontal,
    roadCurvy: iconPath,
    roadLeftTurn: iconArrowBendUpLeft,
    roadRightTurn: iconArrowBendUpRight,

    // Bridge Subtypes
    bridgeConcrete: iconBridge,
    bridgeSteel: iconBridge,
    bridgeRock: iconMountains,
    bridgeCulvert: iconWaves,

    // Intersection Subtypes
    intersectionCross: iconPlus,
    intersectionTJunction: iconGitBranch,
    intersectionRoundabout: iconArrowsClockwise,
    intersectionYJunction: iconGitFork,

    // Overhead Subtypes
    overheadTunnel: iconGarage,
    overheadTrees: iconTree,
    overheadTrafficLight: iconTrafficSignal,
    overheadSignGantry: iconSignpost,
    overheadUnknown: iconQuestion,

    // Powerline Subtypes
    powerlineCommunication: iconBroadcast,
    powerlineResidential: iconHouse,
    powerlineIndustrial: iconFactory,
    powerlineTransmission: iconLightning,
    powerlineUnknown: iconQuestion,

    // Rail Crossing Subtypes
    railUncontrolled: iconTrain,
    railControlled: iconTrafficSignal,
    railGated: iconBarricade,
    railSiding: iconTrainTrack,
    railUnknown: iconQuestion,

    // Other Subtypes
    otherGasStation: iconGasPump,
    otherParkingLot: iconCar,
    otherGate: iconGate,
    otherTollStation: iconTicket,
    otherUnknown: iconQuestion,

    // Markers
    markerStart: iconMapPin,
    markerEnd: iconFlag,
    markerObservation: iconEye,
    markerObstruction: iconWarning,

    // Badges
    badgeBridgeSteel: iconBridge,
    badgePowerTransmission: iconLightning,
    badgeRailGated: iconBarricade,
    badgeUnknown: iconQuestion,
} as const;

export type RsIconName = keyof typeof RsIcons;

/**
 * Get icon path by point type
 */
export function getIconForPointType(type: string): string {
    const typeMap: Record<string, string> = {
        bridge: RsIcons.bridge,
        powerline: RsIcons.powerLine,
        power_line: RsIcons.powerLine,
        railroad: RsIcons.railCrossing,
        rail_crossing: RsIcons.railCrossing,
        intersection: RsIcons.intersection,
        road: RsIcons.road,
        overhead: RsIcons.overhead,
        overhead_obstruction: RsIcons.overhead,
        other: RsIcons.other,
        custom: RsIcons.other,
    };
    return typeMap[type?.toLowerCase()] || RsIcons.other;
}
