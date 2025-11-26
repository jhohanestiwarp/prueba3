import { getConnectionManager, Repository } from "typeorm";
import { CommentsCreatorHistory } from "../../entities/comments-creator-history.entity";
import { AddCommentCreatorHistoryRequest } from "../dto/comments-creator-history/add-comment-creator-history.request";
import { Injectable } from "@nestjs/common";
@Injectable()
export class CommentsCreatorHistoryService {
  private _repo: Repository<CommentsCreatorHistory>;


    constructor() {
      //  const cnnManager = getConnectionManager().get();
      //  this._repo = cnnManager.getRepository(CommentsCreatorHistory);
    }
    async getOne(item: any){
        return this._repo.findOne({
            select: ["userName", "first_name", "last_name"],
            where: {
                caseId: item.processInstanceId,
                idBonitaComment: item.id,
            }
        });

    }

    async create(request: AddCommentCreatorHistoryRequest){
        const entity = new CommentsCreatorHistory();
        Object.assign(entity, request);

        this._repo.save(entity);
        return entity.id;
    }
}
