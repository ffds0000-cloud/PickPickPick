export type VehicleImage = {
  id: string;
  file: string;
  title: string;
  truck: string;
  setting: 'road' | 'dirt' | 'trail' | 'desert' | 'forest' | 'snow' | 'studio';
  credit: string;
  license: string;
  source: string;
};

export const vehicleImages: VehicleImage[] = [
  {
    id: "v1",
    file: "/images/vehicles/v01-c017.jpg",
    title: "Toyota Hilux 3.0 G 4x4 2009",
    truck: "Toyota Hilux",
    setting: "road",
    credit: "Ethan Llamas",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v2",
    file: "/images/vehicles/v02-c019.jpg",
    title: "Toyota Hilux 2.8 G 4x4 2017",
    truck: "Toyota Hilux",
    setting: "trail",
    credit: "Ethan Llamas",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v3",
    file: "/images/vehicles/v03-c037.jpg",
    title: "Toyota Hilux 7th generation",
    truck: "Toyota Hilux",
    setting: "forest",
    credit: "Mateusmatsuda",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v4",
    file: "/images/vehicles/v04-c040.jpg",
    title: "Toyota Hilux KUN26L 3.0 G 4x4 Grayish Brown Metallic",
    truck: "Toyota Hilux",
    setting: "road",
    credit: "Ethan Llamas",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v5",
    file: "/images/vehicles/v05-c044.jpg",
    title: "2022 Toyota Hilux Dakar",
    truck: "Toyota Hilux",
    setting: "desert",
    credit: "Calreyn88",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v6",
    file: "/images/vehicles/v06-c047.jpg",
    title: "2026 Toyota Hilux Z",
    truck: "Toyota Hilux",
    setting: "studio",
    credit: "TTTNIS",
    license: "CC0",
    source: "Wikimedia Commons",
  },
  {
    id: "v7",
    file: "/images/vehicles/v07-c060.jpg",
    title: "Ford Ranger Raptor (P703) 1X7A6774",
    truck: "Ford Ranger",
    setting: "trail",
    credit: "Alexander-93",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v8",
    file: "/images/vehicles/v08-c077.jpg",
    title: "Ford Ranger Raptor (P703) DSC 7063",
    truck: "Ford Ranger",
    setting: "road",
    credit: "Alexander Migl",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v9",
    file: "/images/vehicles/v09-c079.jpg",
    title: "Ford Ranger MS-RT DSC 9290",
    truck: "Ford Ranger",
    setting: "studio",
    credit: "Alexander Migl",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v10",
    file: "/images/vehicles/v10-c089.jpg",
    title: "Ford Ranger P703 3.0 Raptor EcoBoost V6 Code Orange 01",
    truck: "Ford Ranger",
    setting: "road",
    credit: "Ethan Llamas",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v11",
    file: "/images/vehicles/v11-c092.jpg",
    title: "Ford Ranger P375 3.2 Wildtrak 4x4 Chilli Orange",
    truck: "Ford Ranger",
    setting: "trail",
    credit: "Ethan Llamas",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v12",
    file: "/images/vehicles/v12-c093.jpg",
    title: "Ford Ranger P375 2.0 Bi-Turbo Raptor Blue Lightning",
    truck: "Ford Ranger",
    setting: "dirt",
    credit: "Ethan Llamas",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v13",
    file: "/images/vehicles/v13-c105.jpg",
    title: "Nissan NP300 Navara DoubleCab",
    truck: "Nissan NP300",
    setting: "road",
    credit: "Thilo Parg",
    license: "CC BY-SA 3.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v14",
    file: "/images/vehicles/v14-c109.jpg",
    title: "2016 Nissan NP300 Navara Tekna DCi 3.0",
    truck: "Nissan NP300",
    setting: "dirt",
    credit: "Vauxford",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
  {
    id: "v15",
    file: "/images/vehicles/v15-c110.jpg",
    title: "2018 Nissan Navara N-Guard DCi Automatic 2.3 Front",
    truck: "Nissan Navara",
    setting: "trail",
    credit: "Vauxford",
    license: "CC BY-SA 4.0",
    source: "Wikimedia Commons",
  },
];

export function imagesForSetting(
  setting: VehicleImage['setting'],
): VehicleImage[] {
  return vehicleImages.filter((i) => i.setting === setting);
}
