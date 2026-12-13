import type {ForwardRefExoticComponent, RefAttributes} from 'react'
import type {JiggiconProps as BaseProps, JiggiconHandle, JiggiconData} from 'jiggicons-react'
export type {JiggiconHandle, JiggiconData, JiggiconVariant, JiggiconAnimate} from 'jiggicons-react'
export interface JiggiconProps extends BaseProps {
  /** Motion is off unless explicitly enabled. Sound is independent. */
  animation?: boolean
}
type Props = JiggiconProps & RefAttributes<JiggiconHandle>
export type JiggiconComponent = ForwardRefExoticComponent<Props> & {icon: JiggiconData}
export declare const Jiggicon: ForwardRefExoticComponent<Props & {icon: JiggiconData}>
export declare function createJiggicon(icon: JiggiconData): JiggiconComponent
export declare const Heart: JiggiconComponent
export declare const Bell: JiggiconComponent
export declare const Camera: JiggiconComponent
export declare const Home: JiggiconComponent
export declare const Rocket: JiggiconComponent
export declare const Saved: JiggiconComponent
export declare const Message: JiggiconComponent
export declare const Umbrella: JiggiconComponent
export declare const Key: JiggiconComponent
export declare const Gift: JiggiconComponent
export declare const Windmill: JiggiconComponent
export declare const MusicNote2: JiggiconComponent
export declare const Folder: JiggiconComponent
export declare const Upload: JiggiconComponent
export declare const Clock: JiggiconComponent
export declare const Leaf: JiggiconComponent
export declare const Magnet: JiggiconComponent
export declare const Cart: JiggiconComponent
export declare const Star: JiggiconComponent
export declare const Mail: JiggiconComponent
export declare const Anchor: JiggiconComponent
export declare const Download: JiggiconComponent
export declare const Lightbulb: JiggiconComponent
export declare const Headphones: JiggiconComponent
export declare const Globe: JiggiconComponent
export declare const Send: JiggiconComponent
export declare const Confetti: JiggiconComponent
export declare const ToggleLeft: JiggiconComponent
export declare const Trophy: JiggiconComponent
export declare const WeatherMoon: JiggiconComponent
export declare const Feather: JiggiconComponent
export declare const Handshake: JiggiconComponent
export declare const Broom: JiggiconComponent
export declare const Pin: JiggiconComponent
export declare const Calculator: JiggiconComponent
export declare const Building: JiggiconComponent
export declare const Calendar: JiggiconComponent
export declare const Glasses: JiggiconComponent
export declare const Headset: JiggiconComponent
export declare const Door: JiggiconComponent
export declare const Airplane: JiggiconComponent
export declare const Balloon: JiggiconComponent
export declare const Bone: JiggiconComponent
export declare const Campfire: JiggiconComponent
export declare const Map: JiggiconComponent
export declare const IceCream: JiggiconComponent
export declare const Lasso: JiggiconComponent
export declare const Ghost: JiggiconComponent
export declare const Bug: JiggiconComponent
export declare const Beach: JiggiconComponent
export declare const Dumbbell: JiggiconComponent
export declare const Parachute: JiggiconComponent
export declare const Bot: JiggiconComponent
export declare const Eye: JiggiconComponent
export declare const Briefcase: JiggiconComponent
export declare const Earth: JiggiconComponent
export declare const Flashlight: JiggiconComponent
export declare const Cube: JiggiconComponent
export declare const Book: JiggiconComponent
export declare const Laptop: JiggiconComponent
export declare const Scooter: JiggiconComponent
export declare const Phone: JiggiconComponent
export declare const Palette: JiggiconComponent
export declare const Receipt: JiggiconComponent
export declare const Drop: JiggiconComponent
export declare const Sailboat: JiggiconComponent
export declare const Eraser: JiggiconComponent
export declare const Fan: JiggiconComponent
export declare const Food: JiggiconComponent
export declare const Emoji: JiggiconComponent
export declare const Money: JiggiconComponent
export declare const Bed: JiggiconComponent
export declare const PuzzlePiece: JiggiconComponent
export declare const Lock: JiggiconComponent
export declare const Gas: JiggiconComponent
export declare const Bookmark: JiggiconComponent
export declare const Diamond: JiggiconComponent
export declare const EmojiLaugh: JiggiconComponent
export declare const Megaphone: JiggiconComponent
export declare const Flash: JiggiconComponent
