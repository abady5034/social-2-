import { Router } from "express";
import type { Request, Response } from 'express'
import userService from "./user.service"
import { auth, IRequest, IUser, response, validation } from "../../common/index";
import { FollowParamsDTO, followSchema, getProfileSchema, GetUserDTO, getUserSchema, PriacyControlDTO, priacyControlSchema, SearchDTO, searchSchema, updateUserSchema } from "./user.validation";
import { HydratedDocument } from "mongoose";

const router = Router({ strict: true, caseSensitive: true });

router.get(
  "/",
  async (
    req: Request,
    res: Response,
  ): Promise<Response> => {
    return res.status(200).json({ message: "Done From User" });
  },
);

router.get("/me", validation({ schema: getProfileSchema }), auth, async (req: IRequest, res: Response) => {
  let data = await userService.getProfile(req.user as HydratedDocument<IUser>)
  response({ res, ...data })
})

router.get("/follow/:id", validation({ schema: followSchema }), auth, async (req: IRequest, res: Response) => {
  let data = await userService.follow(req.user as HydratedDocument<IUser>, req.params as FollowParamsDTO)
  response({ res, ...data })
})

router.get("/unfollow/:id", validation({ schema: followSchema }), auth, async (req: IRequest, res: Response) => {
  let data = await userService.unfollow(req.user as HydratedDocument<IUser>, req.params as FollowParamsDTO)
  response({ res, ...data })
})

router.get("/search", validation({ schema: searchSchema }), auth, async (req: IRequest, res: Response) => {
  let data = await userService.search(req.user as HydratedDocument<IUser>, req.query as SearchDTO)
  response({ res, ...data })
})


router.get("/:id", validation({ schema: getUserSchema }), auth, async (req: IRequest, res: Response) => {
  let data = await userService.getUser(req.params as GetUserDTO)
  response({ res, ...data })
})

router.put("/me", validation({ schema: updateUserSchema }), auth, async (req: IRequest, res: Response) => {
  let data = await userService.updateUser(req.user as HydratedDocument<IUser>, req.body)
  response({ res, ...data })
})

router.put("/me/priacy-control/:priacyControl", validation({ schema: priacyControlSchema }), auth, async (req: IRequest, res: Response) => {
  let data = await userService.priacyControl(req.user as HydratedDocument<IUser>, req.params as PriacyControlDTO)
  response({ res, ...data })
})


export default router