/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { ExecutionContext, Injectable } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class GqlThrottlerGuard extends ThrottlerGuard {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (this.isGraphQLContext(context)) {
      const gqlCtx = GqlExecutionContext.create(context);
      const ctx = gqlCtx.getContext();
      if (!ctx.req || !ctx.res) {
        return Promise.resolve(true);
      }
    }

    return super.canActivate(context);
  }

  getRequestResponse(context: ExecutionContext) {
    if (this.isGraphQLContext(context)) {
      const gqlCtx = GqlExecutionContext.create(context);
      const ctx = gqlCtx.getContext();
      const req = ctx.req || {};
      const res = ctx.res || { header: () => {} };
      return { req, res };
    }

    const httpContext = context.switchToHttp();
    const req = httpContext.getRequest();
    const res = httpContext.getResponse();
    return { req, res };
  }

  private isGraphQLContext(context: ExecutionContext): boolean {
    const contextType = context.getType<string>();
    return contextType === 'graphql';
  }
}