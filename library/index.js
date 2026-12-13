'use client'
import { createElement, forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { bindTrigger, playSound } from 'jiggicons'
import { Jiggicon as BaseIcon } from 'jiggicons-react'

export const Jiggicon = forwardRef(function Icon({
  icon, animation = false, animate = 'hover', sound = false, volume, variant, onPlay, ...props
}, ref) {
  const inner = useRef(null)
  const enabled = animation === true
  const handle = useRef(null)
  useImperativeHandle(handle, () => ({
    get element() { return inner.current?.element ?? null },
    stop() { inner.current?.stop() },
    play() {
      if (enabled) inner.current?.play()
      else if (sound) {
        playSound(icon, {volume, variant})
        onPlay?.()
      }
    }
  }), [enabled, sound, icon, volume, variant, onPlay])
  useImperativeHandle(ref, () => ({
    get element() { return handle.current?.element ?? null },
    play() { handle.current?.play() },
    stop() { handle.current?.stop() }
  }), [])
  const active = enabled || sound
  useEffect(() => {
    if (!enabled) inner.current?.stop()
    if (active) return bindTrigger(inner.current.element, animate, () => handle.current?.play())
  }, [active, enabled, animate, icon])
  return createElement(BaseIcon, {...props, icon, ref:inner, animate:'none', sound, volume, variant, onPlay})
})

export function createJiggicon(icon) {
  const Component = forwardRef((props, ref) => createElement(Jiggicon, {...props, icon, ref}))
  Component.displayName = icon.name
  Component.icon = icon
  return Component
}

import HeartData from 'jiggicons/icons/heart'
export const Heart = /* @__PURE__ */ createJiggicon(HeartData)
import BellData from 'jiggicons/icons/bell'
export const Bell = /* @__PURE__ */ createJiggicon(BellData)
import CameraData from 'jiggicons/icons/camera'
export const Camera = /* @__PURE__ */ createJiggicon(CameraData)
import HomeData from 'jiggicons/icons/home'
export const Home = /* @__PURE__ */ createJiggicon(HomeData)
import RocketData from 'jiggicons/icons/rocket'
export const Rocket = /* @__PURE__ */ createJiggicon(RocketData)
import SavedData from 'jiggicons/icons/saved'
export const Saved = /* @__PURE__ */ createJiggicon(SavedData)
import MessageData from 'jiggicons/icons/message'
export const Message = /* @__PURE__ */ createJiggicon(MessageData)
import UmbrellaData from 'jiggicons/icons/umbrella'
export const Umbrella = /* @__PURE__ */ createJiggicon(UmbrellaData)
import KeyData from 'jiggicons/icons/key'
export const Key = /* @__PURE__ */ createJiggicon(KeyData)
import GiftData from 'jiggicons/icons/gift'
export const Gift = /* @__PURE__ */ createJiggicon(GiftData)
import WindmillData from 'jiggicons/icons/windmill'
export const Windmill = /* @__PURE__ */ createJiggicon(WindmillData)
import MusicNote2Data from 'jiggicons/icons/music-note-2'
export const MusicNote2 = /* @__PURE__ */ createJiggicon(MusicNote2Data)
import FolderData from 'jiggicons/icons/folder'
export const Folder = /* @__PURE__ */ createJiggicon(FolderData)
import UploadData from 'jiggicons/icons/upload'
export const Upload = /* @__PURE__ */ createJiggicon(UploadData)
import ClockData from 'jiggicons/icons/clock'
export const Clock = /* @__PURE__ */ createJiggicon(ClockData)
import LeafData from 'jiggicons/icons/leaf'
export const Leaf = /* @__PURE__ */ createJiggicon(LeafData)
import MagnetData from 'jiggicons/icons/magnet'
export const Magnet = /* @__PURE__ */ createJiggicon(MagnetData)
import CartData from 'jiggicons/icons/cart'
export const Cart = /* @__PURE__ */ createJiggicon(CartData)
import StarData from 'jiggicons/icons/star'
export const Star = /* @__PURE__ */ createJiggicon(StarData)
import MailData from 'jiggicons/icons/mail'
export const Mail = /* @__PURE__ */ createJiggicon(MailData)
import AnchorData from 'jiggicons/icons/anchor'
export const Anchor = /* @__PURE__ */ createJiggicon(AnchorData)
import DownloadData from 'jiggicons/icons/download'
export const Download = /* @__PURE__ */ createJiggicon(DownloadData)
import LightbulbData from 'jiggicons/icons/lightbulb'
export const Lightbulb = /* @__PURE__ */ createJiggicon(LightbulbData)
import HeadphonesData from 'jiggicons/icons/headphones'
export const Headphones = /* @__PURE__ */ createJiggicon(HeadphonesData)
import GlobeData from 'jiggicons/icons/globe'
export const Globe = /* @__PURE__ */ createJiggicon(GlobeData)
import SendData from 'jiggicons/icons/send'
export const Send = /* @__PURE__ */ createJiggicon(SendData)
import ConfettiData from 'jiggicons/icons/confetti'
export const Confetti = /* @__PURE__ */ createJiggicon(ConfettiData)
import ToggleLeftData from 'jiggicons/icons/toggle-left'
export const ToggleLeft = /* @__PURE__ */ createJiggicon(ToggleLeftData)
import TrophyData from 'jiggicons/icons/trophy'
export const Trophy = /* @__PURE__ */ createJiggicon(TrophyData)
import WeatherMoonData from 'jiggicons/icons/weather-moon'
export const WeatherMoon = /* @__PURE__ */ createJiggicon(WeatherMoonData)
import FeatherData from 'jiggicons/icons/feather'
export const Feather = /* @__PURE__ */ createJiggicon(FeatherData)
import HandshakeData from 'jiggicons/icons/handshake'
export const Handshake = /* @__PURE__ */ createJiggicon(HandshakeData)
import BroomData from 'jiggicons/icons/broom'
export const Broom = /* @__PURE__ */ createJiggicon(BroomData)
import PinData from 'jiggicons/icons/pin'
export const Pin = /* @__PURE__ */ createJiggicon(PinData)
import CalculatorData from 'jiggicons/icons/calculator'
export const Calculator = /* @__PURE__ */ createJiggicon(CalculatorData)
import BuildingData from 'jiggicons/icons/building'
export const Building = /* @__PURE__ */ createJiggicon(BuildingData)
import CalendarData from 'jiggicons/icons/calendar'
export const Calendar = /* @__PURE__ */ createJiggicon(CalendarData)
import GlassesData from 'jiggicons/icons/glasses'
export const Glasses = /* @__PURE__ */ createJiggicon(GlassesData)
import HeadsetData from 'jiggicons/icons/headset'
export const Headset = /* @__PURE__ */ createJiggicon(HeadsetData)
import DoorData from 'jiggicons/icons/door'
export const Door = /* @__PURE__ */ createJiggicon(DoorData)
import AirplaneData from 'jiggicons/icons/airplane'
export const Airplane = /* @__PURE__ */ createJiggicon(AirplaneData)
import BalloonData from 'jiggicons/icons/balloon'
export const Balloon = /* @__PURE__ */ createJiggicon(BalloonData)
import BoneData from 'jiggicons/icons/bone'
export const Bone = /* @__PURE__ */ createJiggicon(BoneData)
import CampfireData from 'jiggicons/icons/campfire'
export const Campfire = /* @__PURE__ */ createJiggicon(CampfireData)
import MapData from 'jiggicons/icons/map'
export const Map = /* @__PURE__ */ createJiggicon(MapData)
import IceCreamData from 'jiggicons/icons/ice-cream'
export const IceCream = /* @__PURE__ */ createJiggicon(IceCreamData)
import LassoData from 'jiggicons/icons/lasso'
export const Lasso = /* @__PURE__ */ createJiggicon(LassoData)
import GhostData from 'jiggicons/icons/ghost'
export const Ghost = /* @__PURE__ */ createJiggicon(GhostData)
import BugData from 'jiggicons/icons/bug'
export const Bug = /* @__PURE__ */ createJiggicon(BugData)
import BeachData from 'jiggicons/icons/beach'
export const Beach = /* @__PURE__ */ createJiggicon(BeachData)
import DumbbellData from 'jiggicons/icons/dumbbell'
export const Dumbbell = /* @__PURE__ */ createJiggicon(DumbbellData)
import ParachuteData from 'jiggicons/icons/parachute'
export const Parachute = /* @__PURE__ */ createJiggicon(ParachuteData)
import BotData from 'jiggicons/icons/bot'
export const Bot = /* @__PURE__ */ createJiggicon(BotData)
import EyeData from 'jiggicons/icons/eye'
export const Eye = /* @__PURE__ */ createJiggicon(EyeData)
import BriefcaseData from 'jiggicons/icons/briefcase'
export const Briefcase = /* @__PURE__ */ createJiggicon(BriefcaseData)
import EarthData from 'jiggicons/icons/earth'
export const Earth = /* @__PURE__ */ createJiggicon(EarthData)
import FlashlightData from 'jiggicons/icons/flashlight'
export const Flashlight = /* @__PURE__ */ createJiggicon(FlashlightData)
import CubeData from 'jiggicons/icons/cube'
export const Cube = /* @__PURE__ */ createJiggicon(CubeData)
import BookData from 'jiggicons/icons/book'
export const Book = /* @__PURE__ */ createJiggicon(BookData)
import LaptopData from 'jiggicons/icons/laptop'
export const Laptop = /* @__PURE__ */ createJiggicon(LaptopData)
import ScooterData from 'jiggicons/icons/scooter'
export const Scooter = /* @__PURE__ */ createJiggicon(ScooterData)
import PhoneData from 'jiggicons/icons/phone'
export const Phone = /* @__PURE__ */ createJiggicon(PhoneData)
import PaletteData from 'jiggicons/icons/palette'
export const Palette = /* @__PURE__ */ createJiggicon(PaletteData)
import ReceiptData from 'jiggicons/icons/receipt'
export const Receipt = /* @__PURE__ */ createJiggicon(ReceiptData)
import DropData from 'jiggicons/icons/drop'
export const Drop = /* @__PURE__ */ createJiggicon(DropData)
import SailboatData from 'jiggicons/icons/sailboat'
export const Sailboat = /* @__PURE__ */ createJiggicon(SailboatData)
import EraserData from 'jiggicons/icons/eraser'
export const Eraser = /* @__PURE__ */ createJiggicon(EraserData)
import FanData from 'jiggicons/icons/fan'
export const Fan = /* @__PURE__ */ createJiggicon(FanData)
import FoodData from 'jiggicons/icons/food'
export const Food = /* @__PURE__ */ createJiggicon(FoodData)
import EmojiData from 'jiggicons/icons/emoji'
export const Emoji = /* @__PURE__ */ createJiggicon(EmojiData)
import MoneyData from 'jiggicons/icons/money'
export const Money = /* @__PURE__ */ createJiggicon(MoneyData)
import BedData from 'jiggicons/icons/bed'
export const Bed = /* @__PURE__ */ createJiggicon(BedData)
import PuzzlePieceData from 'jiggicons/icons/puzzle-piece'
export const PuzzlePiece = /* @__PURE__ */ createJiggicon(PuzzlePieceData)
import LockData from 'jiggicons/icons/lock'
export const Lock = /* @__PURE__ */ createJiggicon(LockData)
import GasData from 'jiggicons/icons/gas'
export const Gas = /* @__PURE__ */ createJiggicon(GasData)
import BookmarkData from 'jiggicons/icons/bookmark'
export const Bookmark = /* @__PURE__ */ createJiggicon(BookmarkData)
import DiamondData from 'jiggicons/icons/diamond'
export const Diamond = /* @__PURE__ */ createJiggicon(DiamondData)
import EmojiLaughData from 'jiggicons/icons/emoji-laugh'
export const EmojiLaugh = /* @__PURE__ */ createJiggicon(EmojiLaughData)
import MegaphoneData from 'jiggicons/icons/megaphone'
export const Megaphone = /* @__PURE__ */ createJiggicon(MegaphoneData)
import FlashData from 'jiggicons/icons/flash'
export const Flash = /* @__PURE__ */ createJiggicon(FlashData)
