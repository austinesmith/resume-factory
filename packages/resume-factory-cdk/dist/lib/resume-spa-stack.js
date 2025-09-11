"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResumeSpaStack = void 0;
const aws_cdk_lib_1 = require("aws-cdk-lib");
const s3 = __importStar(require("aws-cdk-lib/aws-s3"));
const cloudfront = __importStar(require("aws-cdk-lib/aws-cloudfront"));
const origins = __importStar(require("aws-cdk-lib/aws-cloudfront-origins"));
const s3deploy = __importStar(require("aws-cdk-lib/aws-s3-deployment"));
class ResumeSpaStack extends aws_cdk_lib_1.Stack {
    constructor(scope, id, props) {
        super(scope, id, props);
        const siteBucket = new s3.Bucket(this, "SiteBucket", {
            blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
            encryption: s3.BucketEncryption.S3_MANAGED,
            removalPolicy: aws_cdk_lib_1.RemovalPolicy.RETAIN,
            autoDeleteObjects: false,
        });
        // Use an Origin Access Identity (OAI) instead of OAC
        const oai = new cloudfront.OriginAccessIdentity(this, "SiteOAI");
        const distro = new cloudfront.Distribution(this, "SiteDistribution", {
            defaultRootObject: "index.html",
            errorResponses: [
                { httpStatus: 403, responseHttpStatus: 200, responsePagePath: "/index.html", ttl: aws_cdk_lib_1.Duration.minutes(1) },
                { httpStatus: 404, responseHttpStatus: 200, responsePagePath: "/index.html", ttl: aws_cdk_lib_1.Duration.minutes(1) },
            ],
            defaultBehavior: {
                origin: new origins.S3Origin(siteBucket, { originAccessIdentity: oai }),
                viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
                compress: true,
                cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
                responseHeadersPolicy: cloudfront.ResponseHeadersPolicy.SECURITY_HEADERS,
            },
        });
        // Deploy: hashed assets long cache, index.html short cache
        new s3deploy.BucketDeployment(this, "DeployStatic", {
            destinationBucket: siteBucket,
            distribution: distro,
            distributionPaths: ["/*"],
            sources: [
                s3deploy.Source.asset("../resume-app-vue/dist", {
                    exclude: ["index.html"],
                }),
            ],
            cacheControl: [
                s3deploy.CacheControl.setPublic(),
                s3deploy.CacheControl.maxAge(aws_cdk_lib_1.Duration.days(365)),
                s3deploy.CacheControl.immutable(),
            ],
            prune: true,
        });
        new s3deploy.BucketDeployment(this, "DeployIndexHtml", {
            destinationBucket: siteBucket,
            distribution: distro,
            distributionPaths: ["/index.html"],
            sources: [
                s3deploy.Source.asset("../resume-app-vue/dist", {
                    exclude: ["**/*"],
                    include: ["index.html"],
                }),
            ],
            cacheControl: [
                s3deploy.CacheControl.setPublic(),
                s3deploy.CacheControl.maxAge(aws_cdk_lib_1.Duration.minutes(5)),
                s3deploy.CacheControl.mustRevalidate(),
            ],
            prune: false,
        });
    }
}
exports.ResumeSpaStack = ResumeSpaStack;
