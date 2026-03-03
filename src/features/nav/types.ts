export type NavItem = {
  id: string
  title: string
  url: string
  desc: string
}

export type NavSubCategory = {
  name: string
  items: NavItem[]
}

export type NavCategory = {
  id: string
  name: string
  subCategories: NavSubCategory[]
}

export type NavData = {
  categories: NavCategory[]
}

