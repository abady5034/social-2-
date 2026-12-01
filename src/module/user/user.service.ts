import { HydratedDocument } from "mongoose";
import { BadRequestException, IUser, NotFoundException } from "../../common/index";
import { DatabaseRepo } from "../../database/db.repo";
import { userModel } from "../../database/model/user.model";
import { FollowParamsDTO, GetUserDTO, PriacyControlDTO, SearchDTO, UpdateUserDTO } from "./user.validation";

class UserService {
    private readonly dbUser: DatabaseRepo<IUser>
    constructor() {
        this.dbUser = new DatabaseRepo<IUser>(userModel)
    }

    async getProfile(user: HydratedDocument<IUser>) {
        return { data: user.toJSON() }
    }

    async follow(user: HydratedDocument<IUser>, params: FollowParamsDTO) {
        let { id } = params
        let userFollow = await this.dbUser.exists({ filter: { id } })
        if (user.followers?.includes(userFollow.id)) throw new BadRequestException({ message: "You Already Follow him" })
        if (user.blocked?.includes(userFollow.id)) throw new BadRequestException({ message: "Erorr , You Block him" })
        userFollow.followers?.push(String(user._id))
        userFollow.followersCount = (userFollow.followersCount ?? 0) + 1
        await userFollow.save()
        return { message: "You Follow him Successfily" }
    }

    async unfollow(user: HydratedDocument<IUser>, params: FollowParamsDTO) {
        let { id } = params
        let userFollow = await this.dbUser.exists({ filter: { id } })
        if (!user.followers?.includes(userFollow.id)) throw new BadRequestException({ message: "You Already Follow him" })
        userFollow.followers?.filter((ele) => ele !== String(userFollow._id))
        userFollow.followersCount = (userFollow.followersCount ?? 0) - 1
        await userFollow.save()
        return { message: "You Unfollow him Successfily" }
    }

    async search(user: HydratedDocument<IUser>, query: SearchDTO) {
        let users = await this.dbUser.findAll({
            filter: {
                id: { $ne: user._id },
                name: {
                    $regex: query.name.trim(),
                    $options: "i"
                },
            },
            limit: Number(query.limit),
            select: "name  profileImage  bio"
        })
        if (users.length <= 0) throw new NotFoundException({ message: "Not Found" })
        return { data: users }
    }

    async getUser(params: GetUserDTO) {
        let { id } = params
        let user = await this.dbUser.exists({ filter: { id } })
        return { data: user.toJSON() }
    }

    async updateUser(user: HydratedDocument<IUser>, body: UpdateUserDTO) {
        let data = await this.dbUser.updateOne({ filter: { id: user._id }, data: { $set: body } })
        return { data: data?.toJSON() }
    }

    async priacyControl(user: HydratedDocument<IUser>, params: PriacyControlDTO) {
        if (user.privacyAccount === params.priacyControl) throw new BadRequestException({ message: `Privacy Account Already ${params.priacyControl}` })
        user.privacyAccount = params.priacyControl
        user.save()
        return { data: user.toJSON() }
    }
}


export default new UserService()