import { Types } from "mongoose"

export interface IPost {
    _id?: Types.ObjectId
    ownerId: string | Types.ObjectId
    title: string
    body: string
    image?: string | string[]
    groupId?: string | Types.ObjectId
    likeCount?: number
    commentBlock?: boolean
    createdAt?: string
    updatedAt?: string
}