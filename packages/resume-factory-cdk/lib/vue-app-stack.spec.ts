import * as cdk from 'aws-cdk-lib';
import { Template, Match } from 'aws-cdk-lib/assertions';
import { VueAppStack } from './vue-app-stack';

describe('VueAppStack', () => {
    const app = new cdk.App();
    const stack = new VueAppStack(app, 'TestVueAppStack');
    const template = Template.fromStack(stack);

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
                Statement: Match.arrayWith([
                    Match.objectLike({
                        Action: 's3:GetObject',
                        Effect: 'Allow',
                        Principal: { AWS: '*' },
                        Resource: Match.arrayWith([
                            // Match something like: {"Fn::Join": ["", [{"Fn::GetAtt":["ResumeFactory","Arn"]},"/*"]]}
                            Match.objectLike({ 'Fn::Join': Match.anyValue() }),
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
        const cc: string[] = props.CacheControl as string[];
        const joined = cc.join(','); // normalize
        expect(joined).toMatch(/public/);
        expect(joined).toMatch(/max-age=31536000/);
        expect(joined).toMatch(/immutable/);

        // Ensure destination bucket wiring is correct
        expect(props.DestinationBucketName).toBeDefined();
    });

    test('Exposes WebsiteURL output', () => {
        template.hasOutput('WebsiteURL', {
            Value: Match.anyValue(),
        });
    });
});