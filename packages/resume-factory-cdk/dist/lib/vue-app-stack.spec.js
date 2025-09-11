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
const cdk = __importStar(require("aws-cdk-lib"));
const assertions_1 = require("aws-cdk-lib/assertions");
const vue_app_stack_1 = require("./vue-app-stack");
describe('VueAppStack', () => {
    const app = new cdk.App();
    const stack = new vue_app_stack_1.VueAppStack(app, 'TestVueAppStack');
    const template = assertions_1.Template.fromStack(stack);
    test('Creates one S3 bucket with DESTROY removal policy', () => {
        template.resourceCountIs('AWS::S3::Bucket', 1);
        // RemovalPolicy.DESTROY -> DeletionPolicy 'Delete'
        template.hasResource('AWS::S3::Bucket', {
            DeletionPolicy: 'Delete',
            UpdateReplacePolicy: 'Delete',
        });
    });
    test('Bucket is publicly readable via BucketPolicy (GetObject on bucket/*)', () => {
        // publicReadAccess adds a bucket policy that allows GetObject on bucket arn + /*
        template.hasResourceProperties('AWS::S3::BucketPolicy', {
            PolicyDocument: {
                Statement: assertions_1.Match.arrayWith([
                    assertions_1.Match.objectLike({
                        Action: 's3:GetObject',
                        Effect: 'Allow',
                        Principal: { AWS: '*' },
                        Resource: assertions_1.Match.arrayWith([
                            // Match something like: {"Fn::Join": ["", [{"Fn::GetAtt":["ResumeFactory","Arn"]},"/*"]]}
                            assertions_1.Match.objectLike({ 'Fn::Join': assertions_1.Match.anyValue() }),
                        ]),
                    }),
                ]),
            },
        });
    });
    test('Creates one BucketDeployment with immutable long cache', () => {
        template.resourceCountIs('Custom::CDKBucketDeployment', 1);
        // Check CacheControl contains 'public', 'max-age=31536000', 'immutable'
        const deployments = template.findResources('Custom::CDKBucketDeployment');
        const props = Object.values(deployments)[0].Properties;
        expect(Array.isArray(props.CacheControl)).toBe(true);
        const cc = props.CacheControl;
        const joined = cc.join(','); // normalize
        expect(joined).toMatch(/public/);
        expect(joined).toMatch(/max-age=31536000/);
        expect(joined).toMatch(/immutable/);
        // Ensure destination bucket wiring is correct
        expect(props.DestinationBucketName).toBeDefined();
    });
    test('Exposes WebsiteURL output', () => {
        template.hasOutput('WebsiteURL', {
            Value: assertions_1.Match.anyValue(),
        });
    });
});
